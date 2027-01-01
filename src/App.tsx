import { levels } from './content/levels'
import { isUnlocked, totalPoints } from './engine/progress'
import { standingFor } from './engine/scoring'
import { cases } from './content/cases'
import { CaseScreen } from './screens/CaseScreen'
import { CasesScreen } from './screens/CasesScreen'
import { GlossaryScreen } from './screens/GlossaryScreen'
import { LevelScreen } from './screens/LevelScreen'
import { PathScreen } from './screens/PathScreen'
import { ReviewScreen } from './screens/ReviewScreen'
import { SettingsScreen } from './screens/SettingsScreen'
import { SkillsScreen } from './screens/SkillsScreen'
import { StatisticsScreen } from './screens/StatisticsScreen'
import { useEffects, useHashRoute, useProgress } from './ui/storage'
import { useSync } from './ui/sync'
import { RankBadge, tierName } from './ui/RankBadge'
import { TermTipProvider } from './ui/TermTip'

const NAV = [
  { route: '', label: 'Path' },
  { route: 'cases', label: 'Cases' },
  { route: 'statistics', label: 'Statistics' },
  { route: 'skills', label: 'Skills' },
  { route: 'glossary', label: 'Cards' },
  { route: 'settings', label: 'Settings' },
]

export function App() {
  const route = useHashRoute()
  const { progress, setProgress, saved } = useProgress()
  const effects = useEffects()
  const sync = useSync(progress, setProgress)

  const [page, param] = route.split('/')
  const level = page === 'level' ? levels.find((l) => l.id === param) : undefined
  const points = totalPoints(progress, cases)
  const standing = standingFor(points)

  let screen
  if (level && isUnlocked(level, progress))
    screen = <LevelScreen key={level.id} level={level} progress={progress} setProgress={setProgress} />
  else if (page === 'cases') {
    const attack = cases.find((c) => c.id === param)
    screen = attack ? <CaseScreen key={attack.id} attack={attack} progress={progress} setProgress={setProgress} /> : <CasesScreen progress={progress} />
  } else if (page === 'statistics') screen = <StatisticsScreen />
  else if (page === 'skills') screen = <SkillsScreen progress={progress} />
  else if (page === 'glossary') screen = <GlossaryScreen progress={progress} />
  else if (page === 'review') screen = <ReviewScreen progress={progress} setProgress={setProgress} />
  else if (page === 'settings' || page === 'sync')
    screen = <SettingsScreen key={param} progress={progress} setProgress={setProgress} saved={saved} effects={effects} sync={sync} linkCode={page === 'sync' ? param : undefined} />
  else screen = <PathScreen progress={progress} />

  return (
    <TermTipProvider>
      <div className="mx-auto max-w-5xl px-4 pb-20 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-x-6 border-b border-line py-2">
          <a href="#/" className="flex min-h-11 items-center font-mono text-sm font-semibold">
            <span aria-hidden="true" className="mr-2 text-signal">&gt;_</span>Trojan Academy
          </a>
          <a href="#/skills" className="flex min-h-11 items-center gap-2.5 font-mono text-xs text-ash hover:text-bone">
            <RankBadge tier={standing.rank.tier} progress={standing.progress} className="size-9" />
            <span className="sr-only">Rank: {standing.rank.name}, {tierName(standing.rank.tier)}. </span>
            <span>
              <span aria-hidden="true" className="block font-semibold text-bone">{standing.rank.tier}</span>
              {points} pts, {saved ? 'saved' : 'not saved'}
            </span>
          </a>
          <nav aria-label="Main" className="-mx-1 flex w-full justify-between sm:mx-0 sm:w-auto">
            {NAV.map((item) => {
              const current = (level || page === 'review' ? '' : page === 'sync' ? 'settings' : (page ?? '')) === item.route
              return (
                <a
                  key={item.route} href={`#/${item.route}`} aria-current={current ? 'page' : undefined}
                  className={`flex min-h-11 items-center px-1 font-mono text-xs sm:px-3 sm:text-sm ${current ? 'text-bone underline decoration-signal decoration-2 underline-offset-8' : 'text-ash hover:text-bone'}`}
                >
                  {item.label}
                </a>
              )
            })}
          </nav>
        </header>
        {!saved && (
          <p role="alert" className="border-l-2 border-signal bg-raised p-3 text-sm">
            Your browser is not storing data, so progress will be lost when you close this tab. You can save it to a file in Settings.
          </p>
        )}
        <main>{screen}</main>
      </div>
    </TermTipProvider>
  )
}
