import { useCallback, useEffect, useRef, useState } from 'react'
import { cases } from '../content/cases'
import { glossary } from '../content/glossary'
import { levels } from '../content/levels'
import { mergeProgress, type Progress } from '../engine/progress'
import { canEncrypt, decrypt, encrypt, keysFrom, newCode, type Keys } from '../engine/synccode'
import { load, parseSave, remove, save } from './storage'

const SYNC_KEY = 'trojan-academy/sync'
const WAIT_MS = 3000

/** Grows with new content. An older app drops results it does not know, so it must not write. */
const CONTENT = levels.length + cases.length + glossary.length

export type SyncStatus =
  | 'off' | 'working' | 'synced'
  | 'offline'      // tries again by itself
  | 'outdated'     // this tab is older than the save
  | 'unavailable'  // no sync service at this address
  | 'busy'         // a daily limit is reached
  | 'unreadable'   // the save cannot be decrypted

/** Why sync was switched off, or could not be switched on. */
export type SyncNotice = 'gone' | 'unknown-code' | 'failed'

/** `version` 0: this device has never seen the online save. */
interface Link { code: string; version: number }

function readLink(): Link | undefined {
  try {
    const { code, version } = JSON.parse(load(SYNC_KEY) ?? '') as Record<string, unknown>
    return typeof code === 'string' && typeof version === 'number' ? { code, version } : undefined
  } catch {
    return undefined
  }
}

class SyncProblem extends Error {
  constructor(readonly status: SyncStatus) { super(status) }
}

async function call(keys: Keys, method: string, body?: object, keepalive = false) {
  let response: Response
  try {
    response = await fetch('api/save', {
      method, keepalive, cache: 'no-store', credentials: 'omit',
      headers: { Authorization: `Bearer ${keys.id}` },
      ...(body ? { body: JSON.stringify(body) } : {}),
    })
  } catch {
    throw new SyncProblem('offline')
  }
  // A plain web server answers with its own pages here.
  if (!response.headers.get('Content-Type')?.includes('application/json')) throw new SyncProblem(response.status >= 500 ? 'offline' : 'unavailable')
  if (response.status === 429) throw new SyncProblem('busy')
  if (![200, 404, 409].includes(response.status)) throw new SyncProblem('offline')
  return { status: response.status, body: await response.json() as { version: number; data: string } }
}

/** Same progress, same text, whatever order it was built in. */
const canonical = (p: Progress): string => JSON.stringify(parseSave(JSON.stringify(p)))

async function open(keys: Keys, data: string): Promise<Progress> {
  let content: unknown
  let progress: Progress | undefined
  try {
    const raw = JSON.parse(await decrypt(keys.key, data)) as Record<string, unknown>
    content = raw.content
    progress = parseSave(JSON.stringify(raw.progress))
  } catch {
    throw new SyncProblem('unreadable')
  }
  if (typeof content === 'number' && content > CONTENT) throw new SyncProblem('outdated')
  if (!progress) throw new SyncProblem('unreadable')
  return progress
}

export interface Sync {
  status: SyncStatus
  code: string | undefined
  notice: SyncNotice | undefined
  turnOn: () => void
  /** Connects to an existing save. Resolves to false if that did not work. */
  join: (code: string) => Promise<boolean>
  turnOff: () => void
  /** Deletes the online save. Resolves to false if that did not work. */
  deleteOnline: () => Promise<boolean>
  syncNow: () => void
}

export function useSync(progress: Progress, setProgress: (change: (p: Progress) => Progress) => void): Sync {
  const [code, setCode] = useState(() => readLink()?.code)
  const [status, setStatus] = useState<SyncStatus>(code ? 'working' : 'off')
  const [notice, setNotice] = useState<SyncNotice>()
  const current = useRef(progress)
  const synced = useRef('')
  const running = useRef<Promise<void>>(undefined)
  const again = useRef(false)
  useEffect(() => { current.current = progress }, [progress])

  const forget = useCallback((why?: SyncNotice) => {
    remove(SYNC_KEY)
    synced.current = ''
    setCode(undefined)
    setStatus('off')
    setNotice(why)
  }, [])

  /** Reads the online save, merges it, and writes back if there is something new. */
  const round = useCallback(async (keepalive: boolean) => {
    const link = readLink()
    if (!link) return setStatus('off')
    if (!canEncrypt()) return setStatus('unavailable')
    // While waiting for the server, this tab or another one may have switched sync off.
    const stillOn = () => readLink()?.code === link.code
    const remember = (version: number) => { if (stillOn()) save(SYNC_KEY, JSON.stringify({ code: link.code, version })) }
    try {
      const keys = await keysFrom(link.code)
      for (let attempt = 0; attempt < 5; attempt++) {
        const answer = await call(keys, 'GET', undefined, keepalive)
        if (!stillOn()) return
        let next = current.current
        let base = 0
        if (answer.status === 200) {
          const online = await open(keys, answer.body.data)
          if (!stillOn()) return
          base = answer.body.version
          next = mergeProgress(current.current, online)
          if (canonical(next) !== canonical(current.current)) setProgress((p) => mergeProgress(p, online))
          if (canonical(next) === canonical(online)) {
            synced.current = canonical(next)
            remember(base)
            return setStatus('synced')
          }
        } else if ((readLink()?.version ?? 0) > 0) {
          // It was there before, so it was deleted. Creating it again would undo that.
          return forget('gone')
        }
        const data = await encrypt(keys.key, JSON.stringify({ content: CONTENT, progress: next }))
        if (!stillOn()) return
        const written = await call(keys, 'PUT', { base, data }, keepalive)
        if (written.status === 200) {
          synced.current = canonical(next)
          remember(written.body.version)
          return setStatus(stillOn() ? 'synced' : 'off')
        }
        // Another device was faster. Read its version and merge again.
      }
      setStatus('offline')
    } catch (error) {
      if (stillOn()) setStatus(error instanceof SyncProblem ? error.status : 'offline')
    }
  }, [forget, setProgress])

  /** One round at a time. Requests during a round lead to exactly one more. */
  const sync = useCallback((keepalive = false): Promise<void> => {
    if (running.current) {
      again.current = true
      return running.current
    }
    if (!readLink()) return Promise.resolve()
    setStatus('working')
    running.current = (async () => {
      do {
        again.current = false
        await round(keepalive)
      } while (again.current && readLink())
    })().finally(() => { running.current = undefined })
    return running.current
  }, [round])

  useEffect(() => {
    void sync()
    const onVisibility = () => {
      if (document.visibilityState === 'visible') void sync()
      else if (canonical(current.current) !== synced.current) void sync(true)
    }
    const onOnline = () => void sync()
    // Another tab switched sync on or off.
    const onStorage = (e: StorageEvent) => {
      if (e.key !== SYNC_KEY) return
      const next = readLink()?.code
      setCode(next)
      if (!next) setStatus('off')
      else if (!e.oldValue) void sync()
    }
    document.addEventListener('visibilitychange', onVisibility)
    addEventListener('online', onOnline)
    addEventListener('storage', onStorage)
    return () => {
      document.removeEventListener('visibilitychange', onVisibility)
      removeEventListener('online', onOnline)
      removeEventListener('storage', onStorage)
    }
  }, [sync])

  useEffect(() => {
    if (!code || canonical(progress) === synced.current) return
    const timer = setTimeout(() => void sync(), WAIT_MS)
    return () => clearTimeout(timer)
  }, [progress, code, sync])

  const start = (link: Link) => {
    save(SYNC_KEY, JSON.stringify(link))
    setNotice(undefined)
    setCode(link.code)
    void sync()
  }

  return {
    status, code, notice,
    turnOn: () => start({ code: newCode(), version: 0 }),
    join: async (joined) => {
      try {
        const keys = await keysFrom(joined)
        const answer = await call(keys, 'GET')
        if (answer.status !== 200) {
          setNotice('unknown-code')
          return false
        }
        const online = await open(keys, answer.body.data)
        // Resets before this moment do not count: connecting always joins both sides.
        current.current = { ...current.current, era: online.era }
        setProgress((p) => ({ ...p, era: online.era }))
        start({ code: joined, version: answer.body.version })
        return true
      } catch {
        setNotice('failed')
        return false
      }
    },
    turnOff: () => forget(),
    deleteOnline: async () => {
      const link = readLink()
      if (!link) return true
      try {
        const { status: answer } = await call(await keysFrom(link.code), 'DELETE')
        if (answer !== 200) return false
        forget()
        return true
      } catch {
        return false
      }
    },
    syncNow: () => void sync(),
  }
}
