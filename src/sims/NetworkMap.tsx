import { useState } from 'react'
import type { NetworkMapConfig } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'
import { GoalList } from './GoalList'
import { judgeNetwork, spread } from './servers'

const W = 92
const H = 34

/** Close connections, then watch how far an infection gets. */
export function NetworkMap({ config, solved, onSolve, onMistake }: { config: NetworkMapConfig } & PlayProps) {
  const [closed, setClosed] = useState<string[]>([])
  const [done, setDone] = useState(solved ? 2 : 0)
  const [infected, setInfected] = useState<string[]>([config.start])
  const [ran, setRan] = useState(false)
  const [message, setMessage] = useState<{ ok: boolean; text: string }>()

  const node = (id: string) => config.nodes.find((n) => n.id === id)
  const goals = [{ id: 'watch', text: 'Run the outbreak in the network as it is today.' }, { id: 'protect', text: config.goal }]

  function run() {
    const reached = spread(config.links, closed, config.start)
    setInfected(reached)
    setRan(true)
    if (done === 0) {
      setDone(1)
      return setMessage({ ok: true, text: config.watched })
    }
    const { lost, broken } = judgeNetwork(config, closed)
    if (!lost.length && !broken.length) {
      if (done < 2) onSolve()
      setDone(2)
      return setMessage({ ok: true, text: config.explain })
    }
    if (done < 2) onMistake()
    setMessage({
      ok: false,
      text: [
        lost.length ? `Still reached: ${lost.map((id) => node(id)?.label).join(', ')}.` : '',
        ...broken.map((l) => `Cut, but needed: ${l.needed}`),
      ].filter(Boolean).join(' '),
    })
  }

  function toggle(id: string) {
    setClosed(closed.includes(id) ? closed.filter((c) => c !== id) : [...closed, id])
    setInfected([config.start])
    setRan(false)
    setMessage(undefined)
  }

  return (
    <div className="space-y-5">
      <GoalList goals={goals} done={done} />
      <Panel title="network map">
        <svg viewBox="0 0 320 250" className="block w-full max-w-xl" role="img" aria-label={`Infected: ${infected.map((id) => node(id)?.label).join(', ')}`}>
          {config.links.map((l) => {
            const [a, b] = [node(l.from), node(l.to)]
            if (!a || !b) return null
            const cut = closed.includes(l.id)
            const hot = !cut && infected.includes(l.from) && infected.includes(l.to)
            return <line key={l.id} x1={a.x} y1={a.y} x2={b.x} y2={b.y} strokeWidth={hot ? 2.5 : 1.5} strokeDasharray={cut ? '2 6' : undefined} className={cut ? 'stroke-line' : hot ? 'stroke-signal' : 'stroke-edge'} />
          })}
          {config.nodes.map((n) => {
            const hit = infected.includes(n.id)
            const safe = ran && !hit
            return (
              <g key={n.id}>
                <rect x={n.x - W / 2} y={n.y - H / 2} width={W} height={H} strokeWidth="1.5" className={hit ? 'fill-ink stroke-signal' : safe ? 'fill-ink stroke-done' : 'fill-ink stroke-edge'} />
                <text x={n.x} y={n.y + 4} textAnchor="middle" fontSize="11.5" className={`font-mono ${hit ? 'fill-signal' : 'fill-bone'}`}>{hit ? '✕ ' : safe ? '✓ ' : ''}{n.label}</text>
              </g>
            )
          })}
        </svg>
        <div className="space-y-3 border-t border-line p-3">
          <Button tone="primary" onClick={run}>Run outbreak</Button>
          {done === 1 && <p className="text-sm text-ash">From now on, a run that fails counts as a mistake.</p>}
          <div aria-live="polite">
            {message && <Feedback mark={message.ok ? 'good' : 'bad'} label={message.ok ? 'Goal reached' : 'Not yet'}><Rich text={message.text} /></Feedback>}
          </div>
        </div>
        <div className="space-y-2 border-t border-line p-3">
          <p className="font-mono text-xs text-ash">Connections: tap to close or open</p>
          {config.links.map((l) => {
            const cut = closed.includes(l.id)
            return (
              <button
                key={l.id} type="button" aria-pressed={cut} disabled={done === 0} onClick={() => toggle(l.id)}
                className={`flex min-h-12 w-full items-center justify-between gap-3 border px-3 py-2 text-left disabled:border-line disabled:text-ash ${cut ? 'border-line text-ash' : 'border-edge enabled:hover:border-bone'}`}
              >
                <span className="min-w-0">
                  <span className="block font-mono text-[13px]">{node(l.from)?.label} - {node(l.to)?.label}</span>
                  <span className="block text-sm text-ash">{l.use}</span>
                </span>
                <span className={`shrink-0 font-mono text-xs ${cut ? 'text-signal' : 'text-bone'}`}>{cut ? 'closed' : 'open'}</span>
              </button>
            )
          })}
        </div>
      </Panel>
    </div>
  )
}
