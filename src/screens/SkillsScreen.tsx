import { cases } from '../content/cases'
import { tiers } from '../content/curriculum'
import { levels } from '../content/levels'
import { totalPoints, type Progress } from '../engine/progress'
import { RANKS, standingFor } from '../engine/scoring'
import { Bar } from '../ui/kit'
import { RankBadge, tierName } from '../ui/RankBadge'

export function SkillsScreen({ progress }: { progress: Progress }) {
  const points = totalPoints(progress, cases)
  const standing = standingFor(points)
  return (
    <div className="py-10">
      <h1 className="text-3xl font-semibold">Rank and skills</h1>
      <p className="mt-3 text-ash">
        {points} pts.{' '}
        {standing.next ? `${standing.next.missing} more until ${tierName(standing.next.rank.tier)}.` : 'You have reached the highest rank.'}
      </p>
      <ol className="mt-8 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
        {RANKS.map((rank) => {
          const current = rank === standing.rank
          const reached = points >= rank.from
          return (
            <li
              key={rank.tier} aria-current={current ? 'step' : undefined}
              className={`flex items-center gap-4 border p-3 lg:flex-col lg:items-start lg:p-4 ${current ? 'border-bone bg-raised' : reached ? 'border-done bg-done/10' : 'border-line'}`}
            >
              <RankBadge tier={rank.tier} progress={current ? standing.progress : undefined} className={`size-14 ${reached ? '' : 'opacity-35 grayscale'}`} />
              <div>
                <p className={`font-mono font-semibold ${reached ? '' : 'text-ash'}`}>{rank.tier}</p>
                <p className="text-sm text-ash">{rank.name}</p>
                <p className={`mt-1 font-mono text-xs ${reached && !current ? 'text-done' : 'text-ash'}`}>
                  {current ? 'You are here' : reached ? '✓ Reached' : `from ${rank.from} pts`}
                </p>
              </div>
            </li>
          )
        })}
      </ol>
      <h2 className="mt-14 text-xl font-semibold">Skills</h2>
      <p className="mt-3 max-w-[60ch] text-ash">
        What you have covered in each tier. Tiers with missing modules say so, so a full bar never means you know everything.
      </p>
      <div className="mt-10 grid gap-x-12 gap-y-10 md:grid-cols-2">
        {tiers.map((tier) => {
          const own = levels.filter((l) => tier.modules.some((m) => m.id === l.moduleId))
          const done = own.filter((l) => progress.best[l.id] !== undefined)
          const started = tier.modules.filter((m) => own.some((l) => l.moduleId === m.id)).length
          const average = done.length
            ? Math.round(done.reduce((sum, l) => sum + (progress.best[l.id] ?? 0), 0) / done.length)
            : undefined
          return (
            <section key={tier.id}>
              <h3 className="flex justify-between gap-4 text-lg font-semibold">
                {tier.title}
                <span className={`font-mono text-sm font-normal ${own.length > 0 && done.length === own.length ? 'text-done' : 'text-ash'}`}>
                  {own.length > 0 && done.length === own.length && '✓ '}{done.length}/{own.length} levels
                </span>
              </h3>
              <div className="mt-3"><Bar value={done.length} max={own.length} label={`${tier.title}: finished levels`} /></div>
              <p className="mt-3 text-sm text-ash">
                {average === undefined ? 'No score yet.' : `Average score ${average}.`}{' '}
                {started} of {tier.modules.length} modules have playable levels.
              </p>
            </section>
          )
        })}
      </div>
    </div>
  )
}
