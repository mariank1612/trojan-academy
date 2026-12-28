import { useState } from 'react'
import { canEncrypt, readCode, showCode } from '../engine/synccode'
import { Button, Feedback } from '../ui/kit'
import type { Sync, SyncNotice, SyncStatus } from '../ui/sync'

const STATUS: Record<SyncStatus, string> = {
  off: '',
  working: '… Syncing',
  synced: '✓ In sync. This device is up to date.',
  offline: '✕ The sync service cannot be reached. You can go on playing, it tries again later.',
  outdated: '✕ Another device already uses a newer version of the game. Reload this page to continue syncing.',
  unavailable: '✕ There is no sync service at this address.',
  busy: '✕ The daily limit is reached. Syncing continues tomorrow, and your progress stays safe on this device.',
  unreadable: '✕ The online save cannot be read. Your progress on this device is unchanged.',
}

const NOTICE: Record<SyncNotice, string> = {
  gone: 'The online save was deleted, so sync is off. Your progress on this device is unchanged.',
  'unknown-code': 'There is no save for this code. Compare it with your other device.',
  failed: 'That did not work. Check your connection and try again.',
}

/** Settings block for playing on several devices. `offered` is a code from a link that was opened. */
export function SyncSection({ sync, offered }: { sync: Sync; offered: string | undefined }) {
  const [typed, setTyped] = useState(offered ? showCode(offered) : '')
  const [mode, setMode] = useState<'join' | 'delete' | undefined>(offered ? 'join' : undefined)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<{ mark: 'good' | 'bad'; label: string; text: string }>()
  const code = readCode(typed)
  const problem = !['off', 'working', 'synced'].includes(sync.status)

  async function run(action: () => Promise<boolean>, done: string, failed?: string) {
    setBusy(true)
    setMessage(undefined)
    const ok = await action()
    setBusy(false)
    if (ok) {
      setMode(undefined)
      setTyped('')
      setMessage({ mark: 'good', label: 'Done', text: done })
    } else if (failed) setMessage({ mark: 'bad', label: 'Not yet', text: failed })
  }

  async function share() {
    if (!sync.code) return
    const url = `${location.origin}${location.pathname}#/sync/${sync.code}`
    try {
      if (navigator.share) return await navigator.share({ title: 'Trojan Academy sync', url })
      await navigator.clipboard.writeText(url)
      setMessage({ mark: 'good', label: 'Copied', text: 'Open the link on your other device. Do not share it with others.' })
    } catch (error) {
      if (error instanceof Error && error.name === 'AbortError') return
      setMessage({ mark: 'bad', label: 'Not copied', text: 'Please type the code on your other device.' })
    }
  }

  const joinForm = (
    <form
      className="border border-signal p-4"
      onSubmit={(e) => { e.preventDefault(); if (code) void run(() => sync.join(code), 'This device is connected. Both devices now share their progress.') }}
    >
      <label className="block">
        <span className="font-semibold">Sync code of your other device</span>
        <input
          value={typed} onChange={(e) => setTyped(e.target.value)} autoComplete="off" autoCapitalize="characters" spellCheck={false}
          className="mt-2 block min-h-11 w-full border border-edge bg-ink px-3 font-mono text-base"
        />
      </label>
      <p className="mt-3 text-[15px] text-ash">
        {sync.code
          ? 'This device leaves its current sync and joins the other one. '
          : ''}
        The progress of both devices is joined, and the best result of each level counts. Only connect with a code that is your own.
      </p>
      {typed !== '' && !code && <p className="mt-2 text-sm">A code has 26 letters and digits.</p>}
      <div className="mt-4 flex flex-wrap gap-2">
        <Button tone="primary" type="submit" disabled={!code || busy}>Connect</Button>
        <Button onClick={() => { setMode(undefined); setTyped('') }}>Cancel</Button>
      </div>
    </form>
  )

  return (
    <section className="mt-12">
      <h2 className="text-lg font-semibold">Play on several devices</h2>
      {!canEncrypt() ? (
        <p className="mt-2 text-ash">Sync needs a secure address that starts with https. Until then, move your progress with a file.</p>
      ) : (
        <>
          <p className="mt-2 text-ash">
            No account needed. A sync code connects your devices. Your progress is encrypted on this device before it is sent, so the
            server cannot read it. Without sync, nothing leaves your device.
          </p>
          {sync.code ? (
            <>
              <p role="status" className={`mt-4 ${problem ? 'border-l-2 border-signal pl-3' : sync.status === 'synced' ? 'text-done' : ''}`}>{STATUS[sync.status]}</p>
              <p className="mt-4 font-mono text-xs text-ash">Your sync code</p>
              <p className="mt-1 border border-edge bg-raised p-3 font-mono text-lg break-words select-all">{showCode(sync.code)}</p>
              <p className="mt-2 text-sm text-ash">Whoever has this code can read and change your progress. Write it down: without it, the online save cannot be opened.</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <Button tone="primary" onClick={() => void share()}>Send link to my device</Button>
                <Button onClick={sync.syncNow} disabled={sync.status === 'working'}>Sync now</Button>
                <Button onClick={() => { sync.turnOff(); setMessage({ mark: 'good', label: 'Sync is off here', text: 'Your progress stays on this device. Other devices are still connected.' }) }}>Turn off here</Button>
                <Button onClick={() => setMode('delete')}>Delete online save</Button>
              </div>
            </>
          ) : (
            <div className="mt-4 flex flex-wrap gap-2">
              <Button tone="primary" onClick={() => { setMessage(undefined); sync.turnOn() }}>Turn on sync</Button>
              <Button onClick={() => { setMessage(undefined); setMode('join') }}>I have a code</Button>
            </div>
          )}
          <div aria-live="polite" className="mt-5 space-y-4">
            {mode === 'join' && joinForm}
            {mode === 'delete' && sync.code && (
              <div className="border border-signal p-4">
                <p>This deletes the online save and switches sync off. Each device keeps its own progress.</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button tone="primary" disabled={busy} onClick={() => void run(sync.deleteOnline, 'The online save is deleted.', NOTICE.failed)}>Delete online save</Button>
                  <Button onClick={() => setMode(undefined)}>Cancel</Button>
                </div>
              </div>
            )}
            {sync.notice && !busy && <Feedback mark="bad" label={sync.notice === 'gone' ? 'Sync is off' : 'Not connected'}>{NOTICE[sync.notice]}</Feedback>}
            {message && <Feedback mark={message.mark} label={message.label}>{message.text}</Feedback>}
          </div>
        </>
      )}
    </section>
  )
}
