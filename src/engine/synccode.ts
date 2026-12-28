/**
 * The sync code and what is made from it. The code never leaves the device:
 * the server only gets an id and an encrypted text, and neither leads back to the code.
 */

// No I, L, O and U, because they are easy to misread.
const LETTERS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ'
const BYTES = 16
const LENGTH = 26

const encodeCode = (bytes: Uint8Array): string => {
  let bits = bytes.reduce((n, b) => (n << 8n) | BigInt(b), 0n) << 2n
  let code = ''
  for (let i = 0; i < LENGTH; i++, bits >>= 5n) code = LETTERS[Number(bits & 31n)] + code
  return code
}

export const newCode = (): string => encodeCode(crypto.getRandomValues(new Uint8Array(BYTES)))

/** For people: in groups that are easy to compare. */
export const showCode = (code: string): string => code.replace(/.{5}(?=.{5})/g, '$&-')

/** Accepts spaces, dashes, small letters and typical misreadings. */
export function readCode(text: string): string | undefined {
  const code = text.toUpperCase().replace(/[\s-]/g, '').replaceAll('O', '0').replace(/[IL]/g, '1')
  if (code.length !== LENGTH || [...code].some((c) => !LETTERS.includes(c))) return undefined
  // 26 letters hold two bits more than the code needs. They must be empty.
  return LETTERS.indexOf(code[LENGTH - 1] ?? '') % 4 === 0 ? code : undefined
}

export interface Keys { id: string; key: CryptoKey }

/** Browsers only offer encryption on https addresses and on localhost. */
export const canEncrypt = (): boolean => globalThis.crypto?.subtle !== undefined

export async function keysFrom(code: string): Promise<Keys> {
  const text = new TextEncoder()
  const secret = await crypto.subtle.importKey('raw', text.encode(code), 'HKDF', false, ['deriveBits', 'deriveKey'])
  const use = (info: string) => ({ name: 'HKDF', hash: 'SHA-256', salt: text.encode('trojan-academy/sync/1'), info: text.encode(info) })
  const id = await crypto.subtle.deriveBits(use('id'), secret, 256)
  const key = await crypto.subtle.deriveKey(use('key'), secret, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'])
  return { id: toText(new Uint8Array(id)), key }
}

export async function encrypt(key: CryptoKey, text: string): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12))
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text)))
  const all = new Uint8Array(iv.length + sealed.length)
  all.set(iv)
  all.set(sealed, iv.length)
  return toText(all)
}

/** Fails if the text was changed or belongs to another code. */
export async function decrypt(key: CryptoKey, data: string): Promise<string> {
  const all = Uint8Array.from(atob(data.replaceAll('-', '+').replaceAll('_', '/')), (c) => c.charCodeAt(0))
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(0, 12) }, key, all.slice(12)))
}

function toText(bytes: Uint8Array): string {
  let text = ''
  for (const b of bytes) text += String.fromCharCode(b)
  return btoa(text).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '')
}
