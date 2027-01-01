import { CHECKED, keyFigures, statisticSources, topics, type Chart, type KnownCase } from '../content/statistics'
import { Rich } from '../ui/Rich'

const jump = (id: string) => () => document.getElementById(id)?.scrollIntoView()

function Sources({ ids }: { ids: string[] }) {
  return (
    <p className="mt-3 text-sm text-ash">
      Source:{' '}
      {statisticSources.filter((s) => ids.includes(s.id)).map((s, i) => (
        <span key={s.id}>{i > 0 && '; '}<a href={s.url} target="_blank" rel="noopener noreferrer" className="underline decoration-edge underline-offset-4 hover:text-bone">{s.label}</a></span>
      ))}
    </p>
  )
}

/** Every bar has its value as text, so the chart can be read without seeing the bars. */
function BarChart({ chart }: { chart: Chart }) {
  const longest = Math.max(...chart.bars.map((b) => b.value))
  return (
    <figure className="min-w-0 border-t border-line pt-5">
      <figcaption>
        <h3 className="text-lg font-semibold">{chart.title}</h3>
        <p className="mt-1 text-sm text-ash">{chart.basis}</p>
      </figcaption>
      <ul className="mt-5 space-y-4">
        {chart.bars.map((bar) => (
          <li key={bar.label}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-[15px]">{bar.label}{bar.note && <span className="text-sm text-ash"> ({bar.note})</span>}</span>
              <span className="shrink-0 font-mono text-sm">{bar.shown}</span>
            </div>
            <svg aria-hidden="true" className="mt-1.5 block h-2 w-full">
              <rect width="100%" height="8" className="fill-raised" />
              <rect width={`${(bar.value / chart.max) * 100}%`} height="8" className={bar.value === longest ? 'fill-signal' : 'fill-edge'} />
            </svg>
          </li>
        ))}
      </ul>
      {chart.caveat && <p className="mt-5 border-l-2 border-edge pl-4 text-[15px] leading-relaxed text-ash"><Rich text={chart.caveat} /></p>}
      <Sources ids={chart.sources} />
    </figure>
  )
}

function KnownCases({ items, note }: { items: KnownCase[]; note?: string }) {
  return (
    <div className="mt-8">
      <h3 className="text-lg font-semibold">The biggest known cases</h3>
      {note && <p className="mt-1 max-w-[65ch] text-sm leading-relaxed text-ash">{note}</p>}
      <ul className="mt-5 divide-y divide-line border-y border-line">
        {items.map((item) => (
          <li key={item.name} className="grid gap-x-10 gap-y-2 py-5 md:grid-cols-[2fr_3fr]">
            <div>
              <p className="font-mono text-xs text-ash">{item.name}, {item.year}</p>
              <p className="mt-1 font-mono text-2xl font-semibold">{item.amount}</p>
              <p className="mt-1 text-sm text-ash">{item.counted}</p>
            </div>
            <div>
              <p className="leading-relaxed"><Rich text={item.text} /></p>
              {item.caseId && <a href={`#/cases/${item.caseId}`} className="inline-flex min-h-11 items-center font-mono text-sm underline decoration-signal underline-offset-4">Play the case</a>}
              <Sources ids={item.sources} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function StatisticsScreen() {
  return (
    <div className="py-10">
      <h1 className="text-3xl font-semibold">Statistics</h1>
      <p className="mt-3 max-w-[62ch] leading-relaxed text-ash">
        Real figures about real attacks. No report sees everything: many victims stay silent, and every author counts differently.
        So each chart says what was counted and what it does not show. Last checked: {CHECKED}.
      </p>
      <ul className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {keyFigures.map((f) => (
          <li key={f.amount} className="border-t-2 border-signal pt-4">
            <p className="font-mono text-2xl font-semibold">{f.amount}</p>
            <p className="mt-2 text-[15px] leading-relaxed"><Rich text={f.text} /></p>
            <Sources ids={f.sources} />
          </li>
        ))}
      </ul>
      <nav aria-label="Questions" className="mt-12">
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {topics.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={jump(t.id)} className="min-h-12 w-full border border-edge px-3 py-2 text-left font-mono text-sm hover:border-bone">{t.question}</button>
            </li>
          ))}
        </ul>
      </nav>
      {topics.map((t) => (
        <section key={t.id} id={t.id} aria-labelledby={`${t.id}-title`} className="mt-20 scroll-mt-6">
          <h2 id={`${t.id}-title`} className="text-2xl font-semibold">{t.question}</h2>
          <p className="mt-3 max-w-[65ch] text-[17px] leading-relaxed"><Rich text={t.answer} /></p>
          {t.records && <KnownCases items={t.records} note={t.recordsNote} />}
          <div className="mt-10 grid gap-x-12 gap-y-12 md:grid-cols-2">
            {t.charts.map((c) => <BarChart key={c.id} chart={c} />)}
          </div>
          <div className="mt-8 max-w-[65ch] border-l-2 border-signal pl-4">
            <h3 className="font-mono text-sm font-semibold">What this means</h3>
            <p className="mt-1 leading-relaxed"><Rich text={t.lesson} /></p>
          </div>
        </section>
      ))}
    </div>
  )
}
