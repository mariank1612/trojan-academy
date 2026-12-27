import { useRef, useState } from 'react'
import { cases } from '../content/cases'
import { emptyProgress, MAX_IMPORT_BYTES, totalPoints, type Progress } from '../engine/progress'
import { Button, Feedback } from '../ui/kit'
import { downloadSave, parseSave, type EffectsChoice } from '../ui/storage'

const EFFECTS: { id: EffectsChoice; label: string }[] = [
  { id: 'system', label: 'Follow system' }, { id: 'on', label: 'On' }, { id: 'off', label: 'Off' },
]

interface Props {
  progress: Progress
  setProgress: (p: Progress) => void
  saved: boolean
  effects: { choice: EffectsChoice; setChoice: (c: EffectsChoice) => void }
}

export function SettingsScreen({ progress, setProgress, saved, effects }: Props) {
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

  function confirm() {
    if (!pending) return
    setProgress(pending.next)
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
                  : `This replaces your current ${totalPoints(progress, cases)} points with the ${totalPoints(pending.next, cases)} points in the file.`}
              </p>
              <div className="mt-4 flex gap-2">
                <Button tone="primary" onClick={confirm}>{pending.kind === 'reset' ? 'Delete progress' : 'Replace progress'}</Button>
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
