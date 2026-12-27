import { useState } from 'react'
import type { RequestBuilderConfig } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Lines, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'
import { GoalList } from './GoalList'
import { answerRequest, goalMet, statusLine } from './servers'

export function RequestBuilder({ config, solved, onSolve }: { config: RequestBuilderConfig } & PlayProps) {
  const [method, setMethod] = useState('')
  const [path, setPath] = useState('')
  const [bodyId, setBodyId] = useState('')
  const [done, setDone] = useState(solved ? config.goals.length : 0)
  const [sent, setSent] = useState<{ lines: string[]; explain?: string; count: number }>()

  const body = config.bodies.find((b) => b.id === bodyId)?.content ?? ''
  const ready = method !== '' && path !== ''

  function send() {
    const response = answerRequest(config.routes, method, path, body)
    const goal = config.goals[done]
    const met = goal !== undefined && goalMet(goal, method, path, response.status)
    setSent({
      count: (sent?.count ?? 0) + 1,
      lines: [`HTTP/1.1 ${statusLine(response.status)}`, ...response.headers, '', ...response.body.split('\n')],
      ...(met ? { explain: goal.explain } : {}),
    })
    if (met) {
      setDone(done + 1)
      if (done + 1 === config.goals.length) onSolve()
    }
  }

  return (
    <div className="space-y-5">
      <GoalList goals={config.goals} done={done} />
      <Panel title={`request to ${config.host}`}>
        <div className="space-y-4 p-3">
          <Chips label="Method" values={config.methods.map((m) => ({ id: m, label: m }))} value={method} onPick={setMethod} />
          <Chips label="Path" values={config.paths.map((p) => ({ id: p, label: p }))} value={path} onPick={setPath} />
          <Chips label="Body" values={[{ id: '', label: 'No body' }, ...config.bodies]} value={bodyId} onPick={setBodyId} />
          <div className="border-t border-line pt-3 font-mono text-[13px] leading-6 break-words whitespace-pre-wrap">
            <span className={method ? '' : 'text-ash'}>{method || 'METHOD'}</span>{' '}
            <span className={path ? '' : 'text-ash'}>{path || '/path'}</span> HTTP/1.1{'\n'}Host: {config.host}
            {body && `\n\n${body}`}
          </div>
          <Button tone="primary" disabled={!ready} onClick={send}>Send request</Button>
        </div>
      </Panel>
      <div aria-live="polite" className="space-y-4">
        {sent && <Panel key={sent.count} title="response"><Lines lines={sent.lines} /></Panel>}
        {sent?.explain && <Feedback mark="good" label="Goal reached"><Rich text={sent.explain} /></Feedback>}
        {sent && !sent.explain && done < config.goals.length && (
          <p className="text-[15px] text-ash">Read the response. It does not reach the current goal yet. Trying things here is free.</p>
        )}
      </div>
    </div>
  )
}

function Chips({ label, values, value, onPick }: {
  label: string; values: { id: string; label: string }[]; value: string; onPick: (id: string) => void
}) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 font-mono text-xs text-ash">{label}</p>
      <div className="flex flex-wrap gap-2">
        {values.map((v) => (
          <button
            key={v.id} type="button" aria-pressed={v.id === value} onClick={() => onPick(v.id)}
            className={`min-h-11 border px-3 font-mono text-sm ${v.id === value ? 'border-signal bg-raised' : 'border-edge hover:border-bone'}`}
          >
            {v.label}
          </button>
        ))}
      </div>
    </div>
  )
}
