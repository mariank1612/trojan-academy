import { useState } from 'react'
import type { TerminalConfig } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Lines, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'
import { GoalList } from './GoalList'

/** A pretend terminal. Commands are tapped, and every output is fixed text from the level. */
export function Terminal({ config, solved, onSolve, onMistake }: { config: TerminalConfig } & PlayProps) {
  const [done, setDone] = useState(solved ? config.goals.length : 0)
  const [ran, setRan] = useState<{ id: string; met: boolean; count: number }>()
  const command = config.commands.find((c) => c.id === ran?.id)
  const goal = config.goals[done]
  const explained = ran?.met ? config.goals[done - 1] : undefined

  function run(id: string) {
    const met = goal?.command === id
    setRan({ id, met, count: (ran?.count ?? 0) + 1 })
    if (met) {
      setDone(done + 1)
      if (done + 1 === config.goals.length) onSolve()
    } else if (goal) onMistake()
  }

  return (
    <div className="space-y-5">
      <GoalList goals={config.goals} done={done} />
      <Panel title={config.host}>
        <div className="flex flex-col items-stretch gap-2 p-3" role="group" aria-label="Commands">
          {config.commands.map((c) => (
            <Button key={c.id} className="text-left break-words" onClick={() => run(c.id)}>
              <span aria-hidden="true" className="mr-2 text-signal">$</span>{c.command}
            </Button>
          ))}
        </div>
        <div aria-live="polite">
          {command && ran && (
            <div key={ran.count} className="border-t border-line">
              <Lines lines={[`$ ${command.command}`, ...command.output]} />
            </div>
          )}
        </div>
      </Panel>
      <div aria-live="polite">
        {explained && <Feedback mark="good" label="Goal reached"><Rich text={explained.explain} /></Feedback>}
        {ran && !ran.met && goal && <Feedback mark="bad" label="Not the answer to this goal">Read what the command shows, then pick another one.</Feedback>}
      </div>
    </div>
  )
}
