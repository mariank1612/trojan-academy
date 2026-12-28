import { useState } from 'react'
import type { RuleLabConfig } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'
import { judgeRules } from './servers'

/** Switch rules on and off, then test who gets through. */
export function RuleLab({ config, solved, onSolve, onMistake }: { config: RuleLabConfig } & PlayProps) {
  const [active, setActive] = useState(config.start)
  const [tested, setTested] = useState(false)
  const [done, setDone] = useState(solved)
  const results = judgeRules(config, active)
  const wrong = results.filter((r) => !r.right)

  function toggle(id: string) {
    setActive(active.includes(id) ? active.filter((a) => a !== id) : [...active, id])
    setTested(false)
  }

  function test() {
    setTested(true)
    if (done) return
    if (wrong.length) return onMistake()
    setDone(true)
    onSolve()
  }

  return (
    <Panel title={config.label}>
      <div className="space-y-2 p-3" role="group" aria-label="Rules">
        <p className="font-mono text-xs text-ash">Rules: tap to switch on or off. What no rule allows is blocked.</p>
        {config.rules.map((r) => {
          const on = active.includes(r.id)
          return (
            <button
              key={r.id} type="button" aria-pressed={on} onClick={() => toggle(r.id)}
              className={`flex min-h-12 w-full items-center justify-between gap-3 border px-3 py-2 text-left hover:border-bone ${on ? 'border-edge bg-raised' : 'border-line text-ash'}`}
            >
              <span className="min-w-0">
                <span className="block text-[15px]">{r.label}</span>
                <span className="block font-mono text-xs break-words text-ash">{r.code}</span>
              </span>
              <span className={`shrink-0 font-mono text-xs ${on ? 'text-bone' : 'text-ash'}`}>{on ? 'on' : 'off'}</span>
            </button>
          )
        })}
      </div>
      <div className="space-y-3 border-t border-line p-3">
        <ul className="space-y-2" aria-label="Test cases">
          {results.map((r) => (
            <li key={r.id} className="grid grid-cols-[1fr_auto] gap-3 text-[15px]">
              <span>{r.who}<span className="block text-sm text-ash">{r.wanted ? 'should get through' : 'should be blocked'}</span></span>
              {tested && <span className={`font-mono text-xs leading-6 ${r.right ? 'text-done' : 'text-signal'}`}>{r.right ? '✓' : '✕'} {r.passes ? 'gets through' : 'blocked'}</span>}
            </li>
          ))}
        </ul>
        <Button tone="primary" onClick={test}>Test the rules</Button>
        <div aria-live="polite">
          {tested && wrong.length > 0 && <Feedback mark="bad" label="Not yet"><Rich text={wrong.map((w) => w.why).join(' ')} /></Feedback>}
          {tested && wrong.length === 0 && <Feedback mark="good" label="All cases right"><Rich text={config.explain} /></Feedback>}
        </div>
      </div>
    </Panel>
  )
}
