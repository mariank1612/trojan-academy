import { expect, it } from 'vitest'
import { decrypt, encrypt, keysFrom, newCode, readCode, showCode } from './synccode'

it('makes codes that survive being shown, retyped and misread', () => {
  for (let i = 0; i < 200; i++) {
    const code = newCode()
    expect(code).toMatch(/^[0-9A-HJKMNP-TV-Z]{26}$/)
    expect(readCode(showCode(code))).toBe(code)
    expect(readCode(` ${code.toLowerCase().replaceAll('0', 'o').replaceAll('1', 'l')} `)).toBe(code)
  }
  for (const bad of ['', 'ABC', '0'.repeat(25), '0'.repeat(27), `${'0'.repeat(25)}1`, `${'0'.repeat(25)}U`]) expect(readCode(bad)).toBeUndefined()
})

it('encrypts so that only the same code can read it, and changes are noticed', async () => {
  const code = newCode()
  const [mine, same, other] = await Promise.all([keysFrom(code), keysFrom(code), keysFrom(newCode())])
  expect(mine.id).toMatch(/^[\w-]{43}$/)
  expect(same.id).toBe(mine.id)
  expect(other.id).not.toBe(mine.id)
  const data = await encrypt(mine.key, 'progress “ü”')
  expect(data).toMatch(/^[\w-]+$/)
  expect(await decrypt(same.key, data)).toBe('progress “ü”')
  expect(await encrypt(mine.key, 'progress “ü”')).not.toBe(data)
  await expect(decrypt(other.key, data)).rejects.toThrow()
  const flipped = data.slice(0, 30) + (data[30] === 'A' ? 'B' : 'A') + data.slice(31)
  await expect(decrypt(mine.key, flipped)).rejects.toThrow()
})
