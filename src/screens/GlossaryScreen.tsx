import { glossary } from '../content/glossary'
import type { Progress } from '../engine/progress'

export function GlossaryScreen({ progress }: { progress: Progress }) {
  const categories = [...new Set(glossary.map((t) => t.category))]
  const owned = glossary.filter((t) => progress.terms.includes(t.id)).length
  return (
    <div className="py-10">
      <h1 className="text-3xl font-semibold">Glossary cards</h1>
      <p className="mt-3 text-ash"><span className={owned === glossary.length ? 'text-done' : 'text-bone'}>{owned} of {glossary.length} collected.</span> A card unlocks when a level or case explains its term.</p>
      {categories.map((category) => (
        <section key={category} className="mt-10">
          <h2 className="text-lg font-semibold">{category}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {glossary.filter((t) => t.category === category).map((term) =>
              progress.terms.includes(term.id) ? (
                <li key={term.id} className="border border-line border-t-done bg-panel p-4">
                  <h3 className="font-semibold">{term.name}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed">{term.text}</p>
                </li>
              ) : (
                <li key={term.id} className="flex items-center border border-dashed border-line p-4 font-mono text-sm text-ash">
                  Not found yet
                </li>
              ),
            )}
          </ul>
        </section>
      ))}
    </div>
  )
}
