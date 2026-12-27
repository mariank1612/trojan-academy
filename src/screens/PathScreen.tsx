import { cases } from '../content/cases'
import { COMPANY, tiers } from '../content/curriculum'
import { levels } from '../content/levels'
import { dueReviews, isCaseSolved, isUnlocked, today, totalPoints, type Progress } from '../engine/progress'
import { MAX_SCORE, standingFor } from '../engine/scoring'
import type { Level } from '../engine/types'
import { RankBadge, tierName } from '../ui/RankBadge'
import { Bar } from '../ui/kit'

export function PathScreen({ progress }: { progress: Progress }) {
  const points = totalPoints(progress, cases)
  const { rank, next: nextRank, progress: share } = standingFor(points)
  const due = dueReviews(progress, levels, today()).length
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
          {due > 0 && (
            <a href="#/review" className="mt-3 flex min-h-12 w-fit items-center border border-edge px-5 font-mono text-sm hover:border-bone">
              Review: {due} {due === 1 ? 'question' : 'questions'} due
            </a>
          )}
        </div>
        <a href="#/skills" className="group block border border-line bg-panel p-5 hover:border-edge">
          <span className="flex items-center gap-5">
            <RankBadge tier={rank.tier} progress={share} className="size-24" />
            <span>
              <span className="block font-mono text-xl font-semibold group-hover:underline group-hover:underline-offset-4">{rank.name}</span>
              <span className="mt-1 block text-ash">{tierName(rank.tier)}</span>
              <span className="mt-2 block font-mono text-sm">{points} pts</span>
            </span>
          </span>
          <span className="mt-5 block font-mono text-[13px] leading-6 text-ash">
            {nextRank && <span className="block">Next: {nextRank.rank.tier}, {nextRank.missing} pts to go</span>}
            <span className="block">Levels: {Object.keys(progress.best).length} of {levels.length} done</span>
            <span className="block">Cases: {cases.filter((c) => isCaseSolved(c, progress)).length} of {cases.length} solved</span>
          </span>
        </a>
      </section>

      {tiers.map((tier) => {
        const tierLevels = levels.filter((l) => tier.modules.some((m) => m.id === l.moduleId))
        const tierDone = tierLevels.filter((l) => progress.best[l.id] !== undefined).length
        return (
        <section key={tier.id} className="grid gap-4 border-t border-line py-10 md:grid-cols-[12rem_1fr]">
          <h2 className="text-xl font-semibold">
            <span className="block font-mono text-xs font-normal text-ash">Tier {tier.id}</span>{tier.title}
            {tierLevels.length > 0 && (
              <span className="mt-3 block max-w-48">
                <Bar value={tierDone} max={tierLevels.length} label={`${tier.title}: finished levels`} />
                <span className={`mt-2 block text-xs font-normal ${tierDone === tierLevels.length ? 'text-done' : 'text-ash'}`}>
                  {tierDone === tierLevels.length && '✓ '}{tierDone} of {tierLevels.length} levels done
                </span>
              </span>
            )}
          </h2>
          <ol className="divide-y divide-line">
            {tier.modules.map((module) => {
              const own = levels.filter((l) => l.moduleId === module.id)
              const complete = own.some((l) => l.boss)
              const finished = own.length > 0 && own.every((l) => progress.best[l.id] !== undefined)
              return (
                <li key={module.id} className="py-4 first:pt-0">
                  <div className="flex items-baseline justify-between gap-4">
                    <h3 className={own.length ? 'font-semibold' : 'text-ash'}>
                      <span className={`mr-3 inline-block w-6 ${finished ? 'text-done' : 'text-ash'}`}>{String(module.id).padStart(2, '0')}</span>{module.title}
                    </h3>
                    <span className={`shrink-0 text-right font-mono text-xs ${finished ? 'text-done' : 'text-ash'}`}>
                      {finished ? (complete ? '✓ Module complete' : '✓ Done so far') : complete ? `${own.length} levels` : own.length ? 'More to come' : 'Coming soon'}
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
        )
      })}
    </>
  )
}

function LevelLink({ level, progress }: { level: Level; progress: Progress }) {
  const best = progress.best[level.id]
  const body = (state: string) => (
    <>
      <span>
        <span className="font-mono text-sm font-semibold">
          {level.boss && <span className={`mr-2 border px-1.5 py-0.5 text-xs ${best === undefined ? 'border-signal text-signal' : 'border-done text-done'}`}>BOSS</span>}
          {level.id} {level.title}
        </span>
        <span className="mt-1 block text-sm text-ash">{level.summary}</span>
      </span>
      <span className={`shrink-0 text-right font-mono ${best === undefined ? 'text-xs' : 'text-sm font-semibold text-done'}`}>{state}</span>
    </>
  )
  const box = 'flex min-h-16 items-center justify-between gap-4 border px-4 py-3'
  if (!isUnlocked(level, progress))
    return <div className={`${box} border-line bg-panel text-ash`}>{body(`Locked: finish ${level.requires.filter((id) => progress.best[id] === undefined).join(', ')}`)}</div>
  const state = best !== undefined ? `${best === MAX_SCORE ? '★' : '✓'} ${best}/${MAX_SCORE}` : progress.runs[level.id] ? 'In progress' : `${level.minutes} min`
  return <a href={`#/level/${level.id}`} className={`${box} ${best === undefined ? 'border-edge bg-panel hover:border-signal' : 'border-done bg-done/10 hover:border-bone'}`}>{body(state)}</a>
}
