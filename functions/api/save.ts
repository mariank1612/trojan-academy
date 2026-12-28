/**
 * The optional sync storage: it keeps one encrypted text per sync code.
 * It never sees the code or the progress, and it stores no addresses of visitors.
 */

// The part of Cloudflare's D1 interface that is used here.
interface Statement {
  bind(...values: (string | number)[]): Statement
  first<T>(): Promise<T | null>
  run(): Promise<{ meta: { changes: number } }>
}
export interface Database { prepare(sql: string): Statement }
interface Context { request: Request; env: { DB: Database } }

export const LIMITS = {
  dataLength: 64_000,
  newSavesPerDay: 200,
  saves: 5_000,
  writesPerDay: 500,
  daysUnused: 365,
}

const reply = (status: number, body: object = {}): Response =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } })

/** The id works like a password for the save, so only its hash is stored. */
async function hashedId(request: Request): Promise<string | undefined> {
  const id = /^Bearer ([\w-]{43})$/.exec(request.headers.get('Authorization') ?? '')?.[1]
  if (!id) return undefined
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(id))
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Reads the body, but stops as soon as it is too long. */
async function readBody(request: Request): Promise<{ base: number; data: string } | undefined> {
  const max = LIMITS.dataLength + 100
  if (Number(request.headers.get('Content-Length') ?? 0) > max) return undefined
  const reader = request.body?.pipeThrough(new TextDecoderStream()).getReader()
  let text = ''
  for (let part = await reader?.read(); part && !part.done; part = await reader?.read()) {
    text += part.value
    if (text.length > max) return undefined
  }
  try {
    const { base, data } = JSON.parse(text) as Record<string, unknown>
    const valid = Number.isSafeInteger(base) && (base as number) >= 0 &&
      typeof data === 'string' && data.length <= LIMITS.dataLength && /^[\w-]+$/.test(data)
    return valid ? { base: base as number, data } : undefined
  } catch {
    return undefined
  }
}

export async function handle(request: Request, db: Database, day: number): Promise<Response> {
  const id = await hashedId(request)
  if (!id) return reply(401)

  if (request.method === 'GET') {
    const save = await db.prepare('SELECT data, version, used FROM saves WHERE id = ?').bind(id)
      .first<{ data: string; version: number; used: number }>()
    if (!save) return reply(404)
    if (save.used < day) await db.prepare('UPDATE saves SET used = ?, writes = 0 WHERE id = ? AND used < ?').bind(day, id, day).run()
    return reply(200, { version: save.version, data: save.data })
  }

  if (request.method === 'DELETE') {
    await db.prepare('DELETE FROM saves WHERE id = ?').bind(id).run()
    return reply(200)
  }

  if (request.method !== 'PUT') return reply(405)
  const body = await readBody(request)
  if (!body) return reply(400)

  if (body.base === 0) {
    await db.prepare('DELETE FROM saves WHERE used < ?').bind(day - LIMITS.daysUnused).run()
    const { meta } = await db.prepare(
      `INSERT INTO saves (id, data, version, created, used, writes)
       SELECT ?, ?, 1, ?, ?, 1
       WHERE (SELECT count(*) FROM saves WHERE created = ?) < ? AND (SELECT count(*) FROM saves) < ?
       ON CONFLICT DO NOTHING`,
    ).bind(id, body.data, day, day, day, LIMITS.newSavesPerDay, LIMITS.saves).run()
    if (meta.changes) return reply(200, { version: 1 })
    const exists = await db.prepare('SELECT 1 AS yes FROM saves WHERE id = ?').bind(id).first()
    return reply(exists ? 409 : 429)
  }

  // Only writes on top of the version the device has seen. Otherwise it must merge first.
  const { meta } = await db.prepare(
    `UPDATE saves SET data = ?, version = version + 1, writes = CASE WHEN used = ? THEN writes + 1 ELSE 1 END, used = ?
     WHERE id = ? AND version = ? AND (used <> ? OR writes < ?)`,
  ).bind(body.data, day, day, id, body.base, day, LIMITS.writesPerDay).run()
  if (meta.changes) return reply(200, { version: body.base + 1 })
  const save = await db.prepare('SELECT version FROM saves WHERE id = ?').bind(id).first<{ version: number }>()
  if (!save) return reply(404)
  return reply(save.version === body.base ? 429 : 409)
}

export const onRequest = ({ request, env }: Context): Promise<Response> =>
  handle(request, env.DB, Math.floor(Date.now() / 86_400_000))
