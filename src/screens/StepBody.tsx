import { useMemo, useState } from 'react'
import type { ChoiceStep, DecisionStep, MatchStep, OrderStep, SimConfig, Step, Verdict } from '../engine/types'
import { VERDICT_MISTAKES, MISTAKE_COST } from '../engine/scoring'
import { AccessRule } from '../sims/AccessRule'
import { DevTools } from '../sims/DevTools'
import { InputLab } from '../sims/InputLab'
import { Budget } from '../sims/Budget'
import { NetworkMap } from '../sims/NetworkMap'
import { RuleLab } from '../sims/RuleLab'
import { PasswordLab } from '../sims/PasswordLab'
import { Portal } from '../sims/Portal'
import { RequestBuilder } from '../sims/RequestBuilder'
import { Terminal } from '../sims/Terminal'
import { Triage } from '../sims/Triage'
import { Feedback, type Mark } from '../ui/kit'
import { Rich } from '../ui/Rich'

/** What every interactive step gets. `solved` is true when it was completed before. */
export interface PlayProps {
  solved: boolean
  onSolve: () => void
  onMistake: (count?: number) => void
}

export function StepBody({ step, ...play }: { step: Step } & PlayProps) {
  switch (step.type) {
    case 'text': return null
    case 'choice': return <Choice step={step} {...play} />
    case 'match': return <Match step={step} {...play} />
    case 'order': return <Order step={step} {...play} />
    case 'decision': return <Decision step={step} {...play} />
    case 'sim': return <Sim config={step.sim} {...play} />
  }
}

function Sim({ config, ...play }: { config: SimConfig } & PlayProps) {
  switch (config.kind) {
    case 'request-builder': return <RequestBuilder config={config} {...play} />
    case 'devtools': return <DevTools config={config} {...play} />
    case 'portal': return <Portal config={config} {...play} />
    case 'access-rule': return <AccessRule config={config} {...play} />
    case 'triage': return <Triage config={config} {...play} />
    case 'terminal': return <Terminal config={config} {...play} />
    case 'input-lab': return <InputLab config={config} {...play} />
    case 'network-map': return <NetworkMap config={config} {...play} />
    case 'rule-lab': return <RuleLab config={config} {...play} />
    case 'budget': return <Budget config={config} {...play} />
    case 'password-lab': return <PasswordLab config={config} {...play} />
  }
}

const OPTION = 'block min-h-12 w-full border bg-panel px-4 py-3 text-left leading-snug disabled:cursor-default'
const Prompt = ({ text }: { text: string }) => <p className="max-w-[60ch] text-[17px] font-medium"><Rich text={text} /></p>

function Choice({ step, solved, onSolve, onMistake }: { step: ChoiceStep } & PlayProps) {
  const [tried, setTried] = useState<string[]>(() => (solved ? step.options.filter((o) => o.correct).map((o) => o.id) : []))
  const last = step.options.find((o) => o.id === tried.at(-1))
  const done = step.options.some((o) => o.correct && tried.includes(o.id))
  return (
    <div className="space-y-4">
      <Prompt text={step.prompt} />
      <div className="space-y-2">
        {step.options.map((o) => {
          const wasTried = tried.includes(o.id)
          return (
            <button
              key={o.id} type="button" disabled={done || wasTried}
              onClick={() => { setTried([...tried, o.id]); if (o.correct) onSolve(); else onMistake() }}
              className={`${OPTION} ${wasTried ? (o.correct ? 'border-done bg-done/10' : 'border-signal text-ash') : 'border-edge enabled:hover:border-bone disabled:border-line disabled:text-ash'}`}
            >
              {wasTried && <span className={`mr-2 font-mono ${o.correct ? 'text-done' : 'text-signal'}`}>{o.correct ? '✓' : '✕'}</span>}{o.text}
            </button>
          )
        })}
      </div>
      <div aria-live="polite">
        {last && <Feedback mark={last.correct ? 'good' : 'bad'} label={last.correct ? 'Correct' : 'Not quite'}><Rich text={last.feedback} /></Feedback>}
      </div>
    </div>
  )
}

/** Stable shuffle, so the right column never lines up with the left and does not jump on re-render. */
function shuffled<T extends { id: string }>(items: T[]): T[] {
  const weight = (s: string) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 9973, 7)
  const sorted = items.toSorted((a, b) => weight(a.id) - weight(b.id))
  return sorted.every((item, i) => item === items[i]) ? sorted.toReversed() : sorted
}

function Match({ step, solved, onSolve, onMistake }: { step: MatchStep } & PlayProps) {
  const right = useMemo(() => shuffled(step.pairs), [step])
  const [matched, setMatched] = useState<string[]>(() => (solved ? step.pairs.map((p) => p.id) : []))
  const [picked, setPicked] = useState<string>()
  const [message, setMessage] = useState<{ ok: boolean; text: string }>()

  function answer(id: string) {
    const pair = step.pairs.find((p) => p.id === picked)
    if (!pair) return setMessage({ ok: false, text: 'Pick an item from the first list, then its match.' })
    if (id !== pair.id) {
      onMistake()
      return setMessage({ ok: false, text: `“${pair.left}” does not belong there. Try another match.` })
    }
    const all = [...matched, id]
    setMatched(all)
    setPicked(undefined)
    setMessage({ ok: true, text: pair.why })
    if (all.length === step.pairs.length) onSolve()
  }

  const look = (done: boolean, active: boolean) =>
    `${OPTION} ${done ? 'border-done/50 text-ash' : active ? 'border-signal bg-raised' : 'border-edge enabled:hover:border-bone'}`
  const number = (id: string) => (matched.includes(id) ? <span className="mr-2 font-mono text-done">✓{matched.indexOf(id) + 1}</span> : null)

  return (
    <div className="space-y-4">
      <Prompt text={step.prompt} />
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-2" role="group" aria-label="Items">
          {step.pairs.map((p) => (
            <button key={p.id} type="button" disabled={matched.includes(p.id)} aria-pressed={picked === p.id} onClick={() => setPicked(p.id)} className={look(matched.includes(p.id), picked === p.id)}>
              {number(p.id)}{p.left}
            </button>
          ))}
        </div>
        <div className="space-y-2" role="group" aria-label="Matches">
          {right.map((p) => (
            <button key={p.id} type="button" disabled={matched.includes(p.id)} onClick={() => answer(p.id)} className={look(matched.includes(p.id), false)}>
              {number(p.id)}{p.right}
            </button>
          ))}
        </div>
      </div>
      <div aria-live="polite">
        {message && <Feedback mark={message.ok ? 'good' : 'bad'} label={message.ok ? 'Match' : 'No match'}><Rich text={message.text} /></Feedback>}
      </div>
    </div>
  )
}

function Order({ step, solved, onSolve, onMistake }: { step: OrderStep } & PlayProps) {
  const pool = useMemo(() => shuffled(step.items), [step])
  const [placed, setPlaced] = useState(solved ? step.items.length : 0)
  const [wrong, setWrong] = useState<string>()
  const last = step.items[placed - 1]
  const open = pool.filter((item) => step.items.indexOf(item) >= placed)

  function pick(id: string) {
    if (step.items[placed]?.id !== id) {
      setWrong(id)
      return onMistake()
    }
    setWrong(undefined)
    setPlaced(placed + 1)
    if (placed + 1 === step.items.length) onSolve()
  }

  return (
    <div className="space-y-4">
      <Prompt text={step.prompt} />
      {placed > 0 && (
        <ol className="space-y-1.5">
          {step.items.slice(0, placed).map((item, i) => (
            <li key={item.id} className="grid grid-cols-[2rem_1fr] border border-done/50 px-3 py-2.5 leading-snug">
              <span className="font-mono text-done">{i + 1}</span>
              <span>{item.text}{placed === step.items.length && <span className="mt-1 block text-[15px] text-ash"><Rich text={item.why} /></span>}</span>
            </li>
          ))}
        </ol>
      )}
      {open.length > 0 && (
        <div className="space-y-2" role="group" aria-label={`Pick number ${placed + 1}`}>
          <p className="font-mono text-xs text-ash">Which one is number {placed + 1}?</p>
          {open.map((item) => (
            <button key={item.id} type="button" onClick={() => pick(item.id)} className={`${OPTION} ${wrong === item.id ? 'border-signal' : 'border-edge hover:border-bone'}`}>
              {item.text}
            </button>
          ))}
        </div>
      )}
      <div aria-live="polite">
        {wrong !== undefined && <Feedback mark="bad" label="Not yet">Something else has to happen first.</Feedback>}
        {wrong === undefined && last && open.length > 0 && <Feedback mark="good" label="Right"><Rich text={last.why} /></Feedback>}
      </div>
    </div>
  )
}

const VERDICTS: Record<Verdict, { mark: Mark; label: string }> = {
  strong: { mark: 'good', label: 'Strong decision' },
  workable: { mark: 'mixed', label: 'Workable, with a cost' },
  weak: { mark: 'bad', label: 'Weak decision' },
}

function Decision({ step, solved, onSolve, onMistake }: { step: DecisionStep } & PlayProps) {
  const [picked, setPicked] = useState<string>()
  const done = solved || picked !== undefined
  return (
    <div className="space-y-4">
      <Prompt text={step.prompt} />
      {!done && (
        <>
          <p className="text-sm text-ash">
            You decide once. A workable answer costs {VERDICT_MISTAKES.workable * MISTAKE_COST} points, a weak one {VERDICT_MISTAKES.weak * MISTAKE_COST}.
          </p>
          <div className="space-y-2">
            {step.options.map((o) => (
              <button
                key={o.id} type="button" className={`${OPTION} border-edge hover:border-bone`}
                onClick={() => {
                  setPicked(o.id)
                  if (VERDICT_MISTAKES[o.verdict]) onMistake(VERDICT_MISTAKES[o.verdict])
                  onSolve()
                }}
              >
                {o.text}
              </button>
            ))}
          </div>
        </>
      )}
      <div aria-live="polite" className="space-y-3">
        {done && step.options.map((o) => (
          <Feedback key={o.id} mark={VERDICTS[o.verdict].mark} label={`${VERDICTS[o.verdict].label}${picked === o.id ? ' (your choice)' : ''}`}>
            <p className="font-medium">{o.text}</p>
            <p className="mt-2 text-ash"><Rich text={o.feedback} /></p>
          </Feedback>
        ))}
      </div>
    </div>
  )
}
