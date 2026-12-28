import { useState } from 'react'
import type { InputLabConfig } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Lines, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'
import { GoalList } from './GoalList'

/** Shows how an input becomes part of what the server builds. Nothing is executed: every result is fixed text. */
export function InputLab({ config, solved, onSolve }: { config: InputLabConfig } & PlayProps) {
  const [inputId, setInputId] = useState(config.inputs[0]?.id)
  const [versionId, setVersionId] = useState(config.versions[0]?.id)
  const [done, setDone] = useState(solved ? config.goals.length : 0)
  const [sent, setSent] = useState<{ lines: string[]; explain?: string; count: number }>()

  const input = config.inputs.find((i) => i.id === inputId)
  const version = config.versions.find((v) => v.id === versionId)
  if (!input || !version) return null
  const [before, after] = version.template.split('{input}')

  function send() {
    if (!input || !version) return
    const goal = config.goals[done]
    const met = goal?.input === input.id && goal.version === version.id
    setSent({ lines: version.results[input.id] ?? [], count: (sent?.count ?? 0) + 1, ...(met ? { explain: goal.explain } : {}) })
    if (met) {
      setDone(done + 1)
      if (done + 1 === config.goals.length) onSolve()
    }
  }

  const pick = (legend: string, items: { id: string; label: string; code?: string }[], value: string, onPick: (id: string) => void) => (
    <div role="group" aria-label={legend}>
      <p className="mb-2 font-mono text-xs text-ash">{legend}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((i) => (
          <button
            key={i.id} type="button" aria-pressed={i.id === value} onClick={() => { onPick(i.id); setSent(undefined) }}
            className={`min-h-12 border px-3 py-2 text-left ${i.id === value ? 'border-signal bg-raised' : 'border-edge hover:border-bone'}`}
          >
            <span className="block text-sm">{i.label}</span>
            {i.code !== undefined && <span className="mt-0.5 block font-mono text-[13px] break-words text-ash">{i.code}</span>}
          </button>
        ))}
      </div>
    </div>
  )

  return (
    <div className="space-y-5">
      <GoalList goals={config.goals} done={done} />
      <Panel title={config.host}>
        <div className="space-y-5 p-3">
          {pick(config.versionLabel ?? 'Server version', config.versions, version.id, setVersionId)}
          {pick(config.field, config.inputs.map((i) => ({ id: i.id, label: i.label, code: i.value })), input.id, setInputId)}
          <div>
            <p className="mb-2 font-mono text-xs text-ash">{version.caption}</p>
            <p className="border-l-2 border-edge pl-3 font-mono text-[13px] leading-6 break-words whitespace-pre-wrap">
              {before}<mark className="bg-signal/20 px-0.5 text-bone underline decoration-signal underline-offset-4">{version.encode ? encode(input.value) : input.value}</mark>{after}
            </p>
          </div>
          <Button tone="primary" onClick={send}>{config.button}</Button>
        </div>
      </Panel>
      <div aria-live="polite" className="space-y-4">
        {sent && <Panel key={sent.count} title={config.resultTitle}><Lines lines={sent.lines} /></Panel>}
        {sent?.explain && <Feedback mark="good" label="Goal reached"><Rich text={sent.explain} /></Feedback>}
        {sent && !sent.explain && done < config.goals.length && <p className="text-[15px] text-ash">Not the current goal yet. Trying things here is free.</p>}
      </div>
    </div>
  )
}

const encode = (text: string): string => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
