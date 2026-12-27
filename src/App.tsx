import { useCallback, useEffect, useRef, useState } from 'react'
import { glossary } from './content/glossary'
import { levels } from './content/levels'
import { isUnlocked, totalPoints } from './engine/progress'
import { rankFor } from './engine/scoring'
import { GlossaryScreen } from './screens/GlossaryScreen'
import { LevelScreen } from './screens/LevelScreen'
import { PathScreen } from './screens/PathScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { SkillsScreen } from './screens/SkillsScreen'
import { Button } from './ui/kit'
import { OpenTerm } from './ui/Rich'
import { useEffects, useHashRoute, useProgress } from './ui/storage'

const NAV = [
  { route: '', label: 'Path' },
  { route: 'skills', label: 'Skills' },
  { route: 'glossary', label: 'Cards' },
  { route: 'settings', label: 'Settings' },
]

export function App() {
  const route = useHashRoute()
  const { progress, setProgress, saved } = useProgress()
  const effects = useEffects()
  const [termId, setTermId] = useState<string>()
  const openTerm = useCallback((id: string) => setTermId(id), [])

  const [page, param] = route.split('/')
  const level = page === 'level' ? levels.find((l) => l.id === param) : undefined
  const points = totalPoints(progress)

  let screen
  if (level && isUnlocked(level, progress))
    screen = <LevelScreen key={level.id} level={level} progress={progress} setProgress={setProgress} />
  else if (page === 'skills') screen = <SkillsScreen progress={progress} />
  else if (page === 'glossary') screen = <GlossaryScreen progress={progress} />
  else if (page === 'settings')
    screen = <SettingsScreen progress={progress} setProgress={setProgress} effects={effects} />
  else screen = <PathScreen progress={progress} />

  return (
    <OpenTerm value={openTerm}>
      <div className="mx-auto max-w-5xl px-4 pb-20 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-x-6 border-b border-line py-2">
          <a href="#/" className="flex min-h-11 items-center font-mono text-sm font-semibold">
            <span aria-hidden="true" className="mr-2 text-signal">&gt;_</span>Trojan Academy
          </a>
          <p className="font-mono text-xs text-ash"><span className="hidden sm:inline">{rankFor(points).name} / </span>{points} pts</p>
          <nav aria-label="Main" className="-mx-2 flex w-full sm:mx-0 sm:w-auto">
            {NAV.map((item) => {
              const current = (level ? '' : (page ?? '')) === item.route
              return (
                <a
                  key={item.route} href={`#/${item.route}`} aria-current={current ? 'page' : undefined}
                  className={`flex min-h-11 items-center px-2 font-mono text-sm sm:px-3 ${current ? 'text-bone underline decoration-signal decoration-2 underline-offset-8' : 'text-ash hover:text-bone'}`}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>
        </header>
        {!saved && (
          <p role="alert" className="border-l-2 border-signal bg-raised p-3 text-sm">
            Your browser is not storing data, so progress will be lost when you close this tab. You can export it in Settings.
          </p>
        )}
        <main>{screen}</main>
      </div>
      <TermDialog termId={termId} onClose={() => setTermId(undefined)} />
    </OpenTerm>
  )
}

function TermDialog({ termId, onClose }: { termId: string | undefined; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const term = glossary.find((t) => t.id === termId)
  useEffect(() => {
    if (term) ref.current?.showModal()
  }, [term])
  return (
    <dialog
      ref={ref} onClose={onClose} aria-labelledby="term-name"
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      className="m-auto mb-4 w-[min(28rem,calc(100vw-2rem))] border border-edge bg-panel text-bone sm:mb-auto"
    >
      <div className="p-5">
        <p className="font-mono text-xs text-ash">{term?.category}</p>
        <h2 id="term-name" className="mt-1 text-lg font-semibold">{term?.name}</h2>
        <p className="mt-3 leading-relaxed">{term?.text}</p>
        <Button className="mt-5" onClick={() => ref.current?.close()}>Close</Button>
      </div>
    </dialog>
  )
}
