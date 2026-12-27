import { useState } from 'react'
import type { AccessRuleConfig, AccessRuleId } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'
import { ACCESS_CASES, applyRule, rulePasses, statusLine } from './servers'

export function AccessRule({ config, solved, onSolve, onMistake }: { config: AccessRuleConfig } & PlayProps) {
  const [picked, setPicked] = useState<AccessRuleId | undefined>(() =>
    solved ? config.options.find((o) => rulePasses(o.id))?.id : undefined)
  const [tested, setTested] = useState<AccessRuleId[]>(() => (picked ? [picked] : []))
  const option = config.options.find((o) => o.id === picked)
  const showResult = option !== undefined && tested.at(-1) === option.id

  function runTests() {
    if (!option) return
    if (rulePasses(option.id)) onSolve()
    else if (!tested.includes(option.id)) onMistake()
    setTested([...tested, option.id])
  }

  return (
    <div className="space-y-5">
      <fieldset className="space-y-2">
        <legend className="mb-3 text-[17px] font-medium">Which change do you put into the server?</legend>
        {config.options.map((o) => (
          <label key={o.id} className={`block cursor-pointer border bg-panel px-4 py-3 has-focus-visible:outline-2 ${picked === o.id ? 'border-signal' : 'border-edge hover:border-bone'}`}>
            <span className="flex items-start gap-3">
              <input type="radio" name="rule" className="mt-1 size-4 shrink-0 accent-signal" checked={picked === o.id} onChange={() => setPicked(o.id)} />
              <span className="min-w-0">
                {o.label}
                <code className="mt-1 block font-mono text-[13px] break-words text-ash">{o.code}</code>
              </span>
            </span>
          </label>
        ))}
      </fieldset>
      <Button tone="primary" disabled={!option} onClick={runTests}>Run access tests</Button>
      <div aria-live="polite" className="space-y-4">
        {showResult && (
          <>
            <Panel title="test results">
              <ul className="divide-y divide-line">
                {ACCESS_CASES.map((c) => {
                  const status = applyRule(option.id, c)
                  const ok = (status === 200) === c.allowed
                  return (
                    <li key={c.who} className="grid grid-cols-[1.25rem_1fr] gap-x-2 px-3 py-2 text-[15px]">
                      <span className={`font-mono ${ok ? 'text-done' : 'text-signal'}`}>{ok ? '✓' : '✕'}</span>
                      <span>
                        {c.who}
                        <span className="block font-mono text-xs text-ash">
                          {statusLine(status)}. {ok ? 'As intended' : c.allowed ? 'Should be allowed' : 'Should be refused'}.
                        </span>
                      </span>
                    </li>
                  )
                })}
              </ul>
            </Panel>
            <Feedback mark={rulePasses(option.id) ? 'good' : 'bad'} label={rulePasses(option.id) ? 'All tests pass' : 'Tests failed'}>
              <Rich text={option.feedback} />
            </Feedback>
          </>
        )}
      </div>
    </div>
  )
}
