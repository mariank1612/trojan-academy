import { useEffect, useRef, useState } from 'react'
import { cases } from '../content/cases'
import { emptyProgress, MAX_IMPORT_BYTES, mergeProgress, totalPoints, type Progress } from '../engine/progress'
import { readCode } from '../engine/synccode'
import { Button, Feedback } from '../ui/kit'
import { downloadSave, parseSave, type EffectsChoice } from '../ui/storage'
import type { Sync } from '../ui/sync'
import { SyncSection } from './SyncSection'

const EFFECTS: { id: EffectsChoice; label: string }[] = [
  { id: 'system', label: 'Follow system' }, { id: 'on', label: 'On' }, { id: 'off', label: 'Off' },
]

interface Props {
  progress: Progress
  setProgress: (p: Progress) => void
  saved: boolean
  effects: { choice: EffectsChoice; setChoice: (c: EffectsChoice) => void }
  sync: Sync
  /** From a sync link. */
  linkCode: string | undefined
}

export function SettingsScreen({ progress, setProgress, saved, effects, sync, linkCode }: Props) {
  const [offered] = useState(() => (linkCode ? readCode(linkCode) : undefined))
  // The code is a secret, so it should not stay in the address bar and the history.
  useEffect(() => { if (linkCode) history.replaceState(null, '', '#/settings') }, [linkCode])

  const file = useRef<HTMLInputElement>(null)
  const [pending, setPending] = useState<{ kind: 'import' | 'reset'; next: Progress }>()
  const [message, setMessage] = useState<{ mark: 'good' | 'bad'; label: string; text: string }>()

  async function chooseFile(chosen: File | undefined) {
    if (!chosen) return
    setMessage(undefined)
    const next = chosen.size <= MAX_IMPORT_BYTES ? parseSave(await chosen.text()) : undefined
    if (next) setPending({ kind: 'import', next })
    else setMessage({ mark: 'bad', label: 'Import failed', text: 'This file is not a Trojan Academy save. Your progress is unchanged.' })
  }

  function confirm(how: 'join' | 'replace') {
    if (!pending) return
    // A file from before a reset still counts here, because the player chose it.
    const next = { ...pending.next, era: progress.era }
    // The higher era tells the other devices to take this progress over instead of merging it.
    setProgress(how === 'join' ? mergeProgress(progress, next) : { ...next, era: progress.era + 1 })
    setMessage({ mark: 'good', label: 'Done', text: pending.kind === 'import' ? 'Your save was imported.' : 'Your progress was reset.' })
    setPending(undefined)
  }

  return (
    <div className="max-w-2xl py-10">
      <h1 className="text-3xl font-semibold">Settings</h1>

      <fieldset className="mt-10">
        <legend className="font-mono text-lg font-semibold">Screen effects</legend>
        <p className="mt-2 text-ash">Scanlines, glitches and appearing text. “Follow system” respects your device’s reduced motion setting.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {EFFECTS.map(({ id, label }) => (
            <label key={id} className={`flex min-h-11 cursor-pointer items-center gap-2 border px-4 font-mono text-sm has-focus-visible:outline-2 ${effects.choice === id ? 'border-signal' : 'border-edge'}`}>
              <input type="radio" name="effects" className="accent-signal" checked={effects.choice === id} onChange={() => effects.setChoice(id)} />
              {label}
            </label>
          ))}
        </div>
      </fieldset>

      <SyncSection key={offered} sync={sync} offered={offered} />

      <section className="mt-12">
        <h2 className="text-lg font-semibold">Your progress</h2>
        <p className="mt-2">
          {saved ? '✓ Saved automatically in this browser after every step.' : '✕ This browser is not storing data. Save a file before you close the tab.'}
        </p>
        <p className="mt-2 text-ash">
          The save belongs to this browser and this web address ({location.host}). Another browser, a private window or cleared
          browser data starts from zero. A file is your backup, and it moves your progress to another device.
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={() => downloadSave(progress)}>Save to file</Button>
          <Button onClick={() => file.current?.click()}>Load from file</Button>
          <Button onClick={() => { setMessage(undefined); setPending({ kind: 'reset', next: emptyProgress() }) }}>Reset</Button>
          <input
            ref={file} type="file" accept="application/json,.json" className="hidden" aria-label="Import a save file"
            onChange={(e) => { void chooseFile(e.target.files?.[0]); e.target.value = '' }}
          />
        </div>
        <div aria-live="polite" className="mt-5">
          {pending && (
            <div className="border border-signal p-4">
              <p>
                {pending.kind === 'reset'
                  ? `This deletes your ${totalPoints(progress, cases)} points, cards and unfinished levels. Save a file first if you want to keep them.`
                  : `You have ${totalPoints(progress, cases)} points here, and the file has ${totalPoints(pending.next, cases)}. Joining keeps the best result of each level. Replacing deletes what you have here.`}
                {sync.code && ' Your connected devices follow. To change only this device, turn off sync here first.'}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {pending.kind === 'reset'
                  ? <Button tone="primary" onClick={() => confirm('replace')}>{sync.code ? 'Delete on all devices' : 'Delete progress'}</Button>
                  : (
                    <>
                      <Button tone="primary" onClick={() => confirm('join')}>Join both</Button>
                      <Button onClick={() => confirm('replace')}>Replace progress</Button>
                    </>
                  )}
                <Button onClick={() => setPending(undefined)}>Cancel</Button>
              </div>
            </div>
          )}
          {message && <Feedback mark={message.mark} label={message.label}>{message.text}</Feedback>}
        </div>
      </section>
    </div>
  )
}
