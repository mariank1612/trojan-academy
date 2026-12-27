import { useState } from 'react'
import type { TriageConfig } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'

/** Read each item, look closer where something is hidden, then sort it. */
export function Triage({ config, solved, onSolve, onMistake }: { config: TriageConfig } & PlayProps) {
  const [sorted, setSorted] = useState<string[]>(() => (solved ? config.items.map((i) => i.id) : []))
  const [openId, setOpenId] = useState(config.items[0]?.id)
  const [revealed, setRevealed] = useState<string[]>([])
  const [wrong, setWrong] = useState<string[]>([])

  const item = config.items.find((i) => i.id === openId) ?? config.items[0]
  if (!item) return null
  const done = sorted.includes(item.id)
  const following = config.items.find((i) => i.id !== item.id && !sorted.includes(i.id))
  const show = (id: string) => { setOpenId(id); setWrong([]) }

  function sort(bucket: string) {
    if (!item) return
    if (bucket !== item.answer) {
      setWrong([...wrong, bucket])
      return onMistake()
    }
    const all = [...sorted, item.id]
    setSorted(all)
    if (all.length === config.items.length) onSolve()
  }

  return (
    <div className="space-y-5">
      <ul className="grid gap-1.5 sm:grid-cols-2" aria-label={config.label}>
        {config.items.map((i) => (
          <li key={i.id}>
            <button
              type="button" aria-pressed={i.id === item.id} onClick={() => show(i.id)}
              className={`flex min-h-12 w-full items-baseline gap-3 border px-3 py-2.5 text-left text-[15px] leading-snug ${i.id === item.id ? 'border-signal bg-raised' : sorted.includes(i.id) ? 'border-done/50 text-ash' : 'border-edge hover:border-bone'}`}
            >
              <span className={`w-3 shrink-0 font-mono ${sorted.includes(i.id) ? 'text-done' : 'text-ash'}`}>
                {sorted.includes(i.id) ? <>✓<span className="sr-only"> sorted: </span></> : '·'}
              </span>
              <span className="min-w-0 break-words">{i.title}</span>
            </button>
          </li>
        ))}
      </ul>

      <Panel title={item.title}>
        <dl className="divide-y divide-line px-3 font-mono text-[13px] leading-6">
          {item.facts.map((fact) => {
            const key = `${item.id}/${fact.label}`
            const visible = !fact.reveal || done || revealed.includes(key)
            return (
              <div key={fact.label} className="py-2 sm:grid sm:grid-cols-[9rem_1fr] sm:gap-4">
                <dt className="text-ash">{fact.label}</dt>
                <dd className="break-words">
                  {visible ? fact.value : <Button className="my-1 px-3" onClick={() => setRevealed([...revealed, key])}>{fact.reveal}</Button>}
                </dd>
              </div>
            )
          })}
        </dl>
        {item.text && <p className="border-t border-line px-3 py-4 text-[15px] leading-relaxed whitespace-pre-line">{item.text}</p>}
      </Panel>

      {!done && (
        <div role="group" aria-label="Your decision" className="flex flex-wrap gap-2">
          {config.buckets.map((b) => (
            <Button key={b.id} disabled={wrong.includes(b.id)} onClick={() => sort(b.id)}>
              {wrong.includes(b.id) && '✕ '}{b.label}
            </Button>
          ))}
        </div>
      )}
      <div aria-live="polite" className="space-y-4">
        {!done && wrong.length > 0 && <Feedback mark="bad" label="Not quite">Read the details again. {item.nudge ?? 'What stands out?'}</Feedback>}
        {done && (
          <Feedback mark="good" label={config.buckets.find((b) => b.id === item.answer)?.label ?? 'Sorted'}><Rich text={item.why} /></Feedback>
        )}
        {done && following && <Button onClick={() => show(following.id)}>Next open one</Button>}
      </div>
      <p className="font-mono text-xs text-ash">{sorted.length} of {config.items.length} sorted</p>
    </div>
  )
}
