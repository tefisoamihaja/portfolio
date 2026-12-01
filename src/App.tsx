import { useCallback, useState } from 'react'
import { MotionConfig } from 'framer-motion'
import { GameProvider } from './game/GameContext'
import PressStart from './sections/PressStart'
import TitleScreen from './sections/TitleScreen'
import Character from './sections/Character'
import Quests from './sections/Quests'
import Inventory from './sections/Inventory'
import WorldMap from './sections/WorldMap'
import Recruit from './sections/Recruit'
import Tavern from './sections/Tavern'
import Hud from './components/Hud'
import ContactDock from './components/ContactDock'
import Toasts from './components/Toasts'
import Reveal from './components/Reveal'
import AchievementPopup from './components/AchievementPopup'
import { profile } from './data/content'

export default function App() {
  const [started, setStarted] = useState(false)
  const start = useCallback(() => setStarted(true), [])

  return (
    // reducedMotion="user" : filet de sécurité, coupe les déplacements Framer Motion si le visiteur le demande
    <MotionConfig reducedMotion="user">
      <GameProvider>
        <PressStart open={!started} onStart={start} />
        {started && (
          <a href="#personnage" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50">
            <span className="block rounded-full border-2 border-ink bg-gold px-5 py-2 font-extrabold text-forest">Aller au contenu</span>
          </a>
        )}
        <Hud visible={started} />
        <ContactDock visible={started} />
        <main>
          <TitleScreen started={started} />
          <Reveal>
            <Character />
          </Reveal>
          <Reveal>
            <Quests />
          </Reveal>
          <Reveal>
            <Inventory />
          </Reveal>
          <Reveal>
            <WorldMap />
          </Reveal>
          <Reveal>
            <Recruit />
          </Reveal>
          <Reveal>
            <Tavern />
          </Reveal>
        </main>
        {/* mobile : espace sous le texte (pb-24) pour le bouton de contact flottant */}
        <footer className="border-t-[3px] border-ink bg-forest px-4 pb-24 pt-8 text-center sm:pb-8 text-sm text-parchment/70">
          <p>
            © {new Date().getFullYear()} {profile.fullName} · Fait avec React, TypeScript, Tailwind CSS et Framer Motion
          </p>
        </footer>
        <Toasts />
        <AchievementPopup />
      </GameProvider>
    </MotionConfig>
  )
}
