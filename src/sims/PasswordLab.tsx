import { useState } from 'react'
import type { PasswordLabConfig } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'
import { GoalList } from './GoalList'
import { crackSeconds, duration } from './servers'

export function PasswordLab({ config, solved, onSolve }: { config: PasswordLabConfig } & PlayProps) {
  const [password, setPassword] = useState(config.passwords[0]?.id)
  const [storage, setStorage] = useState(config.storages[0]?.id)
  const [done, setDone] = useState(solved ? config.goals.length : 0)
  const [result, setResult] = useState<{ time: string; explain?: string }>()

  function attack() {
    const p = config.passwords.find((x) => x.id === password)
    const s = config.storages.find((x) => x.id === storage)
    if (!p || !s) return
    const goal = config.goals[done]
    const met = goal !== undefined && goal.password === p.id && goal.storage === s.id
    setResult({ time: duration(crackSeconds(p.guesses, s.rate)), ...(met ? { explain: goal.explain } : {}) })
    if (met) {
      setDone(done + 1)
      if (done + 1 === config.goals.length) onSolve()
    }
  }

  return (
    <div className="space-y-5">
      <GoalList goals={config.goals} done={done} />
      <Panel title="crack lab, example computer">
        <div className="space-y-5 p-3">
          <Pick legend="Password" items={config.passwords} value={password} onPick={(id) => { setPassword(id); setResult(undefined) }} />
          <Pick legend="How the server stored it" items={config.storages} value={storage} onPick={(id) => { setStorage(id); setResult(undefined) }} />
          <Button tone="primary" onClick={attack}>Start guessing</Button>
        </div>
      </Panel>
      <div aria-live="polite" className="space-y-4">
        {result && (
          <p className="font-mono text-sm text-ash">
            Average time until it is found<span className="mt-1 block text-2xl font-semibold text-bone">{result.time}</span>
          </p>
        )}
        {result?.explain && <Feedback mark="good" label="Goal reached"><Rich text={result.explain} /></Feedback>}
        {result && !result.explain && done < config.goals.length && <p className="text-[15px] text-ash">Not the current goal yet. Trying things here is free.</p>}
      </div>
    </div>
  )
}

function Pick({ legend, items, value, onPick }: {
  legend: string; items: { id: string; label: string; note: string }[]; value: string | undefined; onPick: (id: string) => void
}) {
  return (
    <div role="group" aria-label={legend}>
      <p className="mb-2 font-mono text-xs text-ash">{legend}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {items.map((i) => (
          <button
            key={i.id} type="button" aria-pressed={i.id === value} onClick={() => onPick(i.id)}
            className={`min-h-12 border px-3 py-2 text-left ${i.id === value ? 'border-signal bg-raised' : 'border-edge hover:border-bone'}`}
          >
            <span className="block font-mono text-sm break-words">{i.label}</span>
            <span className="block text-sm text-ash">{i.note}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
