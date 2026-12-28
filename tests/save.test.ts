import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { beforeEach, expect, it } from 'vitest'
import { handle, LIMITS, type Database } from '../functions/api/save'

let sqlite: DatabaseSync
let db: Database

/** Gives Node's SQLite the shape of Cloudflare's D1, which is SQLite too. */
beforeEach(() => {
  sqlite = new DatabaseSync(':memory:')
  sqlite.exec(readFileSync('migrations/0001_saves.sql', 'utf8'))
  const statement = (sql: string, values: (string | number)[] = []): ReturnType<Database['prepare']> => ({
    bind: (...v) => statement(sql, v),
    first: async <T>() => (sqlite.prepare(sql).get(...values) as T | undefined) ?? null,
    run: async () => ({ meta: { changes: Number(sqlite.prepare(sql).run(...values).changes) } }),
  })
  db = { prepare: (sql) => statement(sql) }
})

const ID = 'a'.repeat(43)
const DAY = 20_000

async function call(method: string, body?: unknown, { id = ID, day = DAY } = {}) {
  const response = await handle(new Request('https://game.example/api/save', {
    method, headers: { Authorization: `Bearer ${id}` },
    ...(body === undefined ? {} : { body: typeof body === 'string' ? body : JSON.stringify(body) }),
  }), db, day)
  return { status: response.status, ...(await response.json() as { version?: number; data?: string }) }
}

it('creates, reads, updates and deletes a save', async () => {
  expect((await call('GET')).status).toBe(404)
  expect(await call('PUT', { base: 0, data: 'one' })).toEqual({ status: 200, version: 1 })
  expect(await call('PUT', { base: 1, data: 'two' })).toEqual({ status: 200, version: 2 })
  expect(await call('GET')).toEqual({ status: 200, version: 2, data: 'two' })
  expect((await call('DELETE')).status).toBe(200)
  expect((await call('GET')).status).toBe(404)
  expect((await call('PUT', { base: 2, data: 'late' })).status).toBe(404)
})

it('refuses to overwrite a version the device has not seen', async () => {
  await call('PUT', { base: 0, data: 'one' })
  await call('PUT', { base: 1, data: 'two' })
  expect((await call('PUT', { base: 0, data: 'x' })).status).toBe(409)
  expect((await call('PUT', { base: 1, data: 'x' })).status).toBe(409)
  expect((await call('GET')).data).toBe('two')
})

it('keeps saves apart and stores only a hash of the id', async () => {
  await call('PUT', { base: 0, data: 'mine' })
  expect((await call('GET', undefined, { id: 'b'.repeat(43) })).status).toBe(404)
  expect((sqlite.prepare('SELECT id FROM saves').get() as { id: string }).id).not.toContain(ID)
})

it('rejects bad ids, bad bodies, large bodies and other methods', async () => {
  for (const id of ['', 'short', `${ID}x`, `${'a'.repeat(42)}'`]) expect((await call('GET', undefined, { id })).status).toBe(401)
  for (const body of ['', 'no json', 'null', { base: -1, data: 'x' }, { base: 0.5, data: 'x' }, { base: 0, data: '<b>' }, { base: 0, data: '' }, { base: 0 }])
    expect((await call('PUT', body)).status, JSON.stringify(body)).toBe(400)
  expect((await call('PUT', { base: 0, data: 'x'.repeat(LIMITS.dataLength + 1) })).status).toBe(400)
  expect((await call('PUT', { base: 0, data: 'x'.repeat(LIMITS.dataLength) })).status).toBe(200)
  expect((await call('POST', {})).status).toBe(405)
})

it('limits new saves and writes per day', async () => {
  for (let i = 0; i < LIMITS.newSavesPerDay; i++)
    expect((await call('PUT', { base: 0, data: 'x' }, { id: String(i).padStart(43, '0') })).status).toBe(200)
  expect((await call('PUT', { base: 0, data: 'x' })).status).toBe(429)
  expect((await call('PUT', { base: 0, data: 'x' }, { day: DAY + 1 })).status).toBe(200)

  for (let v = 1; v < LIMITS.writesPerDay; v++) await call('PUT', { base: v, data: 'x' }, { day: DAY + 1 })
  expect((await call('PUT', { base: LIMITS.writesPerDay, data: 'x' }, { day: DAY + 1 })).status).toBe(429)
  expect((await call('PUT', { base: LIMITS.writesPerDay, data: 'x' }, { day: DAY + 2 })).status).toBe(200)
})

it('removes saves nobody has used for a year, and reading counts as use', async () => {
  const other = { id: 'b'.repeat(43) }
  await call('PUT', { base: 0, data: 'old' })
  await call('PUT', { base: 0, data: 'read' }, other)
  await call('GET', undefined, { ...other, day: DAY + 300 })
  await call('PUT', { base: 0, data: 'new' }, { id: 'c'.repeat(43), day: DAY + 366 })
  expect((await call('GET', undefined, { day: DAY + 366 })).status).toBe(404)
  expect((await call('GET', undefined, { ...other, day: DAY + 366 })).data).toBe('read')
})
