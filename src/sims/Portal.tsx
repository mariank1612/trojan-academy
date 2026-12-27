import { useState } from 'react'
import type { PortalConfig } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Lines, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'
import { GoalList } from './GoalList'
import { statusLine, vulnerablePortal } from './servers'

export function Portal({ config, solved, onSolve }: { config: PortalConfig } & PlayProps) {
  const own = config.records.find((r) => r.owner === config.user)
  const [idText, setIdText] = useState(String(own?.id ?? ''))
  const [signedIn, setSignedIn] = useState(true)
  const [done, setDone] = useState(solved ? config.goals.length : 0)
  const [sent, setSent] = useState<{ response: ReturnType<typeof vulnerablePortal>; explain?: string }>()
  const [log, setLog] = useState<string[]>([])

  const id = Number(idText)
  const step = (by: number) => setIdText(String(Math.min(9999, Math.max(1, id + by))))

  function send() {
    const response = vulnerablePortal(config.records, signedIn ? config.user : undefined, id)
    const outcome =
      response.status === 401 ? 'signed-out'
      : response.status === 404 ? 'missing-record'
      : response.record?.owner === config.user ? 'own-record' : 'foreign-record'
    const goal = config.goals[done]
    const met = goal?.id === outcome
    setSent({ response, ...(met ? { explain: goal.explain } : {}) })
    setLog([...log, `user=${signedIn ? config.user : '-'} GET /api/customers/${id} ${response.status}`].slice(-6))
    if (met) {
      setDone(done + 1)
      if (done + 1 === config.goals.length) onSolve()
    }
  }

  return (
    <div className="space-y-5">
      <GoalList goals={config.goals} done={done} />
      <Panel title={config.host} aside={<span className="shrink-0">{signedIn ? config.user : 'not signed in'}</span>}>
        <div className="space-y-4 p-3">
          <label htmlFor="record-id" className="block font-mono text-sm">GET /api/customers/<span className="text-signal">{idText || '?'}</span></label>
          <div className="flex gap-2">
            <Button aria-label="Previous ID" onClick={() => step(-1)}>-</Button>
            <input
              id="record-id" inputMode="numeric" autoComplete="off" maxLength={4} value={idText}
              onChange={(e) => setIdText(e.target.value.replace(/\D/g, ''))}
              className="min-h-11 w-24 border border-edge bg-ink px-3 text-center font-mono text-base"
            />
            <Button aria-label="Next ID" onClick={() => step(1)}>+</Button>
          </div>
          <label className="flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
            <input type="checkbox" className="size-5 accent-signal" checked={signedIn} onChange={(e) => setSignedIn(e.target.checked)} />
            Send my session cookie (signed in)
          </label>
          <Button tone="primary" disabled={!idText} onClick={send}>Send request</Button>
        </div>
      </Panel>
      <div aria-live="polite" className="space-y-4">
        {sent && (
          <Panel title={`response: ${statusLine(sent.response.status)}`}>
            {sent.response.record ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1 p-3 font-mono text-[13px] leading-6">
                {sent.response.record.fields.map((f) => (
                  <div key={f.label} className="contents"><dt className="text-ash">{f.label}</dt><dd className="min-w-0 break-words">{f.value}</dd></div>
                ))}
              </dl>
            ) : <Lines lines={[sent.response.body]} />}
          </Panel>
        )}
        {sent?.explain && <Feedback mark="good" label="Goal reached"><Rich text={sent.explain} /></Feedback>}
        {sent && !sent.explain && done < config.goals.length && (
          <p className="text-[15px] text-ash">That does not reach the current goal yet. Trying things here is free.</p>
        )}
      </div>
      {log.length > 0 && <Panel title="server log"><Lines lines={log} /></Panel>}
    </div>
  )
}
