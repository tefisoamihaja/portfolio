import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { ACHIEVEMENTS } from '../data/achievements'
import type { AchievementId } from '../types'
import { sfx } from './sound'
import { music } from './music'

const IDS = new Set<string>(ACHIEVEMENTS.map((a) => a.id))

/** icon : chemin d'une image de /public, ex. './icons/email.png' */
type Toast = { key: number; icon: string; title: string; text: string }

type Game = {
  soundOn: boolean
  toggleSound: () => void
  play: (name: keyof typeof sfx) => void
  unlocked: Set<AchievementId>
  unlock: (id: AchievementId) => void
  notify: (icon: string, title: string, text: string) => void
  toasts: Toast[]
  /** Succès à célébrer en plein écran (le premier de la file), sinon null */
  celebrating: AchievementId | null
  /** Rang du succès célébré (1 à 4) */
  celebratingRank: number
  closeCelebration: () => void
}

const GameCtx = createContext<Game | null>(null)

function load<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function save(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    /* ignoré */
  }
}

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']

export function GameProvider({ children }: { children: ReactNode }) {
  const [soundOn, setSoundOn] = useState<boolean>(() => load('rc-sound', false))
  // Les anciens succès retirés (sauvegardés chez d'anciens visiteurs) sont ignorés
  const [unlocked, setUnlocked] = useState<Set<AchievementId>>(
    () => new Set(load<string[]>('rc-achievements', []).filter((id): id is AchievementId => IDS.has(id))),
  )
  const [toasts, setToasts] = useState<Toast[]>([])
  const soundRef = useRef(soundOn) // lu par `play`, mis à jour dans `toggleSound`

  // Musique de fond : suit le bouton son
  useEffect(() => {
    if (soundOn) music.start()
    else music.stop()
  }, [soundOn])

  const play = useCallback((name: keyof typeof sfx) => {
    if (soundRef.current) sfx[name]()
  }, [])

  const notify = useCallback((icon: string, title: string, text: string) => {
    const key = Date.now() + Math.random()
    setToasts((t) => [...t, { key, icon, title, text }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.key !== key)), 3800)
  }, [])

  // File des succès à célébrer (plusieurs peuvent tomber en même temps)
  const [queue, setQueue] = useState<AchievementId[]>([])
  const closeCelebration = useCallback(() => setQueue((q) => q.slice(1)), [])

  const unlockedRef = useRef(unlocked)
  const unlock = useCallback(
    (id: AchievementId) => {
      if (unlockedRef.current.has(id)) return
      const next = new Set(unlockedRef.current).add(id)
      unlockedRef.current = next
      setUnlocked(next)
      save('rc-achievements', [...next])
      setQueue((q) => [...q, id])
    },
    [],
  )

  // Fanfare à chaque nouvelle célébration affichée
  const celebrating = queue[0] ?? null
  // Nombre de succès obtenus au moment du succès célébré (les suivants de la file ne comptent pas encore)
  const celebratingRank = unlocked.size - queue.length + 1
  useEffect(() => {
    if (celebrating) play('questComplete')
  }, [celebrating, play])

  const toggleSound = useCallback(() => {
    const next = !soundRef.current
    soundRef.current = next
    setSoundOn(next)
    save('rc-sound', next)
    if (next) sfx.select()
  }, [])

  // Code Konami : bascule le monde en mode automne
  useEffect(() => {
    let pos = 0
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key
      pos = k === KONAMI[pos] ? pos + 1 : k === KONAMI[0] ? 1 : 0
      if (pos === KONAMI.length) {
        pos = 0
        const on = document.documentElement.classList.toggle('konami')
        if (on) notify('./icons/joystick.png', 'Code secret !', 'Le monde passe en automne')
        play('achievement')
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [notify, play])

  const value = useMemo(
    () => ({ soundOn, toggleSound, play, unlocked, unlock, notify, toasts, celebrating, celebratingRank, closeCelebration }),
    [soundOn, toggleSound, play, unlocked, unlock, notify, toasts, celebrating, celebratingRank, closeCelebration],
  )
  return <GameCtx.Provider value={value}>{children}</GameCtx.Provider>
}

export function useGame() {
  const g = useContext(GameCtx)
  if (!g) throw new Error('useGame doit être utilisé dans <GameProvider>')
  return g
}
