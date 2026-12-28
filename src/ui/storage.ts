import { useEffect, useState } from 'react'
import { cases } from '../content/cases'
import { glossary } from '../content/glossary'
import { levels } from '../content/levels'
import { emptyProgress, readProgress, type Progress } from '../engine/progress'

const PROGRESS_KEY = 'trojan-academy/progress'
const EFFECTS_KEY = 'trojan-academy/effects'

// Storage can be missing or full, for example in private windows. The game then runs without saving.
export function load(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
export function save(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function remove(key: string): void {
  try {
    localStorage.removeItem(key)
  } catch {
    // Without storage there is nothing to remove.
  }
}

export const parseSave = (text: string): Progress | undefined =>
  readProgress(text, levels, glossary.map((t) => t.id), cases)

function loadProgress(): Progress {
  const raw = load(PROGRESS_KEY)
  if (raw === null) return emptyProgress()
  const progress = parseSave(raw)
  // Keep a copy of a save this version cannot read, because the next save overwrites it.
  if (!progress) save(`${PROGRESS_KEY}/unreadable`, raw)
  return progress ?? emptyProgress()
}

/** Progress is written to this browser after every change, including unfinished levels. */
export function useProgress() {
  const [progress, setProgress] = useState<Progress>(loadProgress)
  const [saved, setSaved] = useState(true)
  useEffect(() => setSaved(save(PROGRESS_KEY, JSON.stringify(progress))), [progress])

  // Follow changes from other tabs. Otherwise the older tab would overwrite the newer progress.
  useEffect(() => {
    const follow = (e: StorageEvent) => {
      const next = e.key === PROGRESS_KEY && e.newValue ? parseSave(e.newValue) : undefined
      if (next) setProgress(next)
    }
    addEventListener('storage', follow)
    return () => removeEventListener('storage', follow)
  }, [])
  return { progress, setProgress, saved }
}

/** Saves the progress as a file, independent of the browser's storage. */
export function downloadSave(progress: Progress): void {
  const url = URL.createObjectURL(new Blob([JSON.stringify(progress, null, 2)], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = `trojan-academy-${new Date().toISOString().slice(0, 10)}.json`
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export type EffectsChoice = 'system' | 'on' | 'off'

export function useEffects() {
  const [choice, setChoice] = useState<EffectsChoice>(() => {
    const stored = load(EFFECTS_KEY)
    return stored === 'on' || stored === 'off' ? stored : 'system'
  })
  useEffect(() => {
    save(EFFECTS_KEY, choice)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)')
    const apply = () => {
      const on = choice === 'system' ? !reduced.matches : choice === 'on'
      document.documentElement.dataset.effects = on ? 'on' : 'off'
    }
    apply()
    reduced.addEventListener('change', apply)
    return () => reduced.removeEventListener('change', apply)
  }, [choice])
  return { choice, setChoice }
}

export function useHashRoute(): string {
  const [route, setRoute] = useState(() => location.hash.slice(2))
  useEffect(() => {
    const update = () => {
      setRoute(location.hash.slice(2))
      scrollTo(0, 0)
    }
    addEventListener('hashchange', update)
    return () => removeEventListener('hashchange', update)
  }, [])
  return route
}
