import { COMPANY, tiers } from '../content/curriculum'
import { levels } from '../content/levels'
import { isUnlocked, totalPoints, type Progress } from '../engine/progress'
import { rankFor } from '../engine/scoring'
import type { Level } from '../engine/types'

export function PathScreen({ progress }: { progress: Progress }) {
  const points = totalPoints(progress)
  const rank = rankFor(points)
  const next = levels.find((l) => progress.best[l.id] === undefined && isUnlocked(l, progress))

  return (
    <>
      <section className="grid gap-8 py-12 sm:py-20 md:grid-cols-[3fr_2fr] md:items-end">
        <div>
          <h1 className="glitch text-[2.5rem] leading-none font-semibold sm:text-6xl">Trojan <br />Academy</h1>
          <p className="mt-6 max-w-[42ch] text-lg leading-relaxed text-ash">
            You are the new hire on the security team at {COMPANY}. Learn how attacks work, so you can judge which ones matter.
          </p>
          {next ? (
            <a href={`#/level/${next.id}`} className="mt-8 inline-flex min-h-12 items-center bg-signal px-5 font-mono text-sm font-semibold text-ink hover:bg-bone">
              {progress.runs[next.id] ? 'Continue' : 'Start'} {next.id} {next.title}
            </a>
          ) : (
            <p className="mt-8 font-mono text-sm">You have finished every level that exists so far. Replay one to improve your score.</p>
          )}
        </div>
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-l border-line pl-4 font-mono text-[13px] leading-6">
          <dt className="text-ash">rank</dt><dd>{rank.name}</dd>
          <dt className="text-ash">points</dt><dd>{points}</dd>
          <dt className="text-ash">levels</dt><dd>{Object.keys(progress.best).length} of {levels.length} built</dd>
          {rank.next && (<><dt className="text-ash">next</dt><dd>{rank.next.name} in {rank.next.missing} pts</dd></>)}
        </dl>
      </section>

      {tiers.map((tier) => (
        <section key={tier.id} className="grid gap-4 border-t border-line py-10 md:grid-cols-[12rem_1fr]">
          <h2 className="text-xl font-semibold">
            <span className="block font-mono text-xs font-normal text-ash">Tier {tier.id}</span>{tier.title}
          </h2>
          <ol className="divide-y divide-line">
            {tier.modules.map((module) => {
              const own = levels.filter((l) => l.moduleId === module.id)
              return (
                <li key={module.id} className="py-4 first:pt-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className={own.length ? 'font-semibold' : 'text-ash'}>
                      <span className="mr-3 inline-block w-6 text-ash">{String(module.id).padStart(2, '0')}</span>{module.title}
                    </h3>
                    <span className="shrink-0 font-mono text-xs text-ash">
                      {own.length ? 'More to come' : 'Coming soon'}
                    </span>
                  </div>
                  <p className="mt-1 pl-9 text-sm text-ash">
                    {module.topics}{module.track === 'deep-dive' && ' (deep dive)'}
                  </p>
                  {own.length > 0 && (
                    <ul className="mt-3 space-y-2 md:pl-9">
                      {own.map((l) => <li key={l.id}><LevelLink level={l} progress={progress} /></li>)}
                    </ul>
                  )}
                </li>
              )
            })}
          </ol>
        </section>
      ))}
    </>
  )
}

function LevelLink({ level, progress }: { level: Level; progress: Progress }) {
  const best = progress.best[level.id]
  const body = (state: string) => (
    <>
      <span>
        <span className="font-mono text-sm font-semibold">{level.id} {level.title}</span>
        <span className="mt-1 block text-sm text-ash">{level.summary}</span>
      </span>
      <span className="shrink-0 font-mono text-xs">{state}</span>
    </>
  )
  const box = 'flex min-h-16 items-center justify-between gap-4 border bg-panel px-4 py-3'
  if (!isUnlocked(level, progress))
    return <div className={`${box} border-line text-ash`}>{body(`Locked: finish ${level.requires.filter((id) => progress.best[id] === undefined).join(', ')}`)}</div>
  const state = best !== undefined ? `✓ ${best}/100` : progress.runs[level.id] ? 'In progress' : `${level.minutes} min`
  return <a href={`#/level/${level.id}`} className={`${box} border-edge hover:border-signal`}>{body(state)}</a>
}
