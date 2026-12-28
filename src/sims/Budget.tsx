import { useState } from 'react'
import type { BudgetConfig } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'
import { judgeBudget } from './servers'

const euros = (amount: number) => `${amount.toLocaleString('en')} €`

/** Choose measures that cover every risk without going over budget. */
export function Budget({ config, solved, onSolve, onMistake }: { config: BudgetConfig } & PlayProps) {
  const [chosen, setChosen] = useState<string[]>([])
  const [handedIn, setHandedIn] = useState(false)
  const [done, setDone] = useState(solved)
  const { cost, open } = judgeBudget(config, chosen)
  const over = cost > config.budget
  const good = !over && open.length === 0

  function toggle(id: string) {
    setChosen(chosen.includes(id) ? chosen.filter((c) => c !== id) : [...chosen, id])
    setHandedIn(false)
  }

  function submit() {
    setHandedIn(true)
    if (done) return
    if (!good) return onMistake()
    setDone(true)
    onSolve()
  }

  return (
    <Panel title="budget plan">
      <ul className="space-y-3 p-3" aria-label="Risks">
        {config.risks.map((r) => {
          const missing = handedIn && open.includes(r)
          return (
            <li key={r.id} className="text-[15px]">
              {handedIn && <span className={`mr-2 font-mono ${missing ? 'text-signal' : 'text-done'}`}>{missing ? '✕' : '✓'}<span className="sr-only">{missing ? ' not covered' : ' covered'}</span></span>}
              {r.label}<span className="block text-sm text-ash">{r.note}</span>
            </li>
          )
        })}
      </ul>
      <div className="space-y-2 border-t border-line p-3" role="group" aria-label="Measures">
        <p className="font-mono text-xs text-ash">Measures: tap to choose</p>
        {config.measures.map((m) => {
          const on = chosen.includes(m.id)
          return (
            <button
              key={m.id} type="button" aria-pressed={on} onClick={() => toggle(m.id)}
              className={`flex min-h-12 w-full items-center justify-between gap-3 border px-3 py-2 text-left hover:border-bone ${on ? 'border-bone bg-raised' : 'border-line'}`}
            >
              <span className="min-w-0">
                <span className="block text-[15px]">{on ? '✓ ' : ''}{m.label}</span>
                <span className="block text-sm text-ash">{m.note}</span>
              </span>
              <span className="shrink-0 font-mono text-[13px]">{euros(m.cost)}</span>
            </button>
          )
        })}
      </div>
      <div className="space-y-3 border-t border-line p-3">
        <p className={`font-mono text-sm ${over ? 'text-signal' : ''}`} aria-live="polite">{euros(cost)} of {euros(config.budget)}{over && ', over budget'}</p>
        <Button tone="primary" onClick={submit}>Hand in the plan</Button>
        <div aria-live="polite">
          {handedIn && !good && (
            <Feedback mark="bad" label="Not yet">
              {[over && 'The plan costs more than you have.', open.length > 0 && `Not covered: ${open.map((r) => r.label).join(', ')}.`].filter(Boolean).join(' ')}
            </Feedback>
          )}
          {handedIn && good && <Feedback mark="good" label="Plan approved"><Rich text={config.explain} /></Feedback>}
        </div>
      </div>
    </Panel>
  )
}
