import { tiers } from '../content/curriculum'
import { levels } from '../content/levels'
import type { Progress } from '../engine/progress'
import { Bar } from '../ui/kit'

export function SkillsScreen({ progress }: { progress: Progress }) {
  return (
    <div className="py-10">
      <h1 className="text-3xl font-semibold">Skills</h1>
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
              <h2 className="flex justify-between gap-4 text-lg font-semibold">
                {tier.title}<span className="font-mono text-sm font-normal text-ash">{done.length}/{own.length} levels</span>
              </h2>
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
