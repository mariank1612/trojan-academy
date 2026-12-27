import { useState } from 'react'
import type { DevToolsConfig, Evidence } from '../engine/types'
import type { PlayProps } from '../screens/StepBody'
import { Button, Feedback, Panel } from '../ui/kit'
import { Rich } from '../ui/Rich'
import { statusLine } from './servers'

const TABS = ['Elements', 'Network', 'Storage'] as const

export function DevTools({ config, solved, onSolve, onMistake }: { config: DevToolsConfig } & PlayProps) {
  const all: Evidence[] = [...config.elements, ...config.network, ...config.storage]
  const total = all.filter((e) => e.finding).length
  const [tab, setTab] = useState<(typeof TABS)[number]>('Elements')
  const [openId, setOpenId] = useState<string>()
  const [flagged, setFlagged] = useState<string[]>(() => (solved ? all.filter((e) => e.finding).map((e) => e.id) : []))
  const found = all.filter((e) => e.finding && flagged.includes(e.id))

  function flag(item: Evidence) {
    const next = [...flagged, item.id]
    setFlagged(next)
    if (!item.finding) onMistake()
    else if (all.every((e) => !e.finding || next.includes(e.id))) onSolve()
  }

  /** Expanded area below a row: details, then the flag button or its result. */
  const details = (item: Evidence, lines: string[]) =>
    openId === item.id && (
      <div className="space-y-3 border-l-2 border-signal bg-raised p-3">
        {lines.length > 0 && (
          <div className="font-mono text-[13px] leading-6 break-words whitespace-pre-wrap">{lines.join('\n')}</div>
        )}
        <div aria-live="polite">
          {!flagged.includes(item.id) ? (
            <Button onClick={() => flag(item)}>Flag as a finding</Button>
          ) : item.finding ? (
            <Feedback mark="good" label={item.finding.title}><Rich text={item.finding.why} /></Feedback>
          ) : (
            <Feedback mark="bad" label="Not a finding"><Rich text={item.harmless} /></Feedback>
          )}
        </div>
      </div>
    )

  const row = (item: Evidence, content: React.ReactNode) => (
    <button
      type="button" aria-expanded={openId === item.id} onClick={() => setOpenId(openId === item.id ? undefined : item.id)}
      className="flex min-h-11 w-full items-center gap-3 px-3 py-2 text-left font-mono text-[13px] leading-5 hover:bg-raised"
    >
      <span className={`w-3 shrink-0 ${item.finding ? 'text-done' : 'text-signal'}`}>{flagged.includes(item.id) ? (item.finding ? '✓' : '✕') : ''}</span>
      {content}
    </button>
  )

  return (
    <div className="space-y-5">
      <Panel title={config.url}>
        <div className="space-y-3 p-4">
          <p className="text-lg font-medium">{config.page.heading}</p>
          <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-[15px]">
            {config.page.rows.map((r) => (
              <div key={r.label} className="contents"><dt className="text-ash">{r.label}</dt><dd>{r.value}</dd></div>
            ))}
          </dl>
          <p className="text-sm text-ash">{config.page.footer}</p>
        </div>
      </Panel>

      <Panel title="Developer tools" aside={<span aria-live="polite" className="shrink-0">{found.length} of {total} findings</span>}>
        <div role="group" aria-label="Developer tools panels" className="flex border-b border-line">
          {TABS.map((t) => (
            <button
              key={t} type="button" aria-pressed={tab === t} onClick={() => { setTab(t); setOpenId(undefined) }}
              className={`min-h-11 px-3 font-mono text-sm sm:px-5 ${tab === t ? 'border-b-2 border-signal' : 'text-ash hover:text-bone'}`}
            >
              {t}
            </button>
          ))}
        </div>

        {tab === 'Elements' && (
          <ul className="py-1">
            {config.elements.map((e) => (
              <li key={e.id}>
                {row(e, <span className={`min-w-0 break-words ${['', 'pl-3', 'pl-6', 'pl-9'][e.indent] ?? ''}`}>{e.code}</span>)}
                {details(e, [])}
              </li>
            ))}
          </ul>
        )}

        {tab === 'Network' && (
          <ul className="divide-y divide-line">
            {config.network.map((n) => (
              <li key={n.id}>
                {row(n, (
                  <span className="grid min-w-0 flex-1 grid-cols-[1fr_auto] gap-x-3 sm:grid-cols-[3rem_1fr_3rem_4rem]">
                    <span className="hidden text-ash sm:inline">{n.method}</span>
                    <span className="min-w-0 break-all">{n.path}</span>
                    <span>{n.status}</span>
                    <span className="hidden text-ash sm:inline">{n.type}</span>
                  </span>
                ))}
                {details(n, [
                  `${n.method} ${n.path}`, ...n.requestHeaders, '', statusLine(n.status), ...n.responseHeaders,
                  ...(n.body ? ['', n.body] : []),
                ])}
              </li>
            ))}
          </ul>
        )}

        {tab === 'Storage' && (['Cookies', 'Local storage'] as const).map((area) => (
          <section key={area}>
            <h3 className="px-3 pt-3 pb-1 text-xs text-ash">{area}</h3>
            <ul className="divide-y divide-line">
              {config.storage.filter((s) => s.area === area).map((s) => (
                <li key={s.id}>
                  {row(s, <span className="min-w-0 break-all">{s.name}<span className="text-ash"> = {s.value}</span></span>)}
                  {details(s, [`Name: ${s.name}`, `Value: ${s.value}`, s.flags])}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Panel>
      {found.length > 0 && (
        <section>
          <h2 className="text-base font-semibold">Your findings</h2>
          <ul className="mt-2 list-inside list-disc text-[15px] text-ash">{found.map((f) => <li key={f.id}>{f.finding?.title}</li>)}</ul>
        </section>
      )}
    </div>
  )
}
