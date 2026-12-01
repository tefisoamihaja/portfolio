import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from '../game/GameContext'

/** Images attendues avant de lancer le jeu : seulement celles visibles dès l'écran titre */
const ASSETS = ['./ui/hero-bg.jpg', './ui/logo.webp', './ui/sound-off.png', './ui/sound-on.png', './ui/achievements.png']

/** Images des succès : chargées ensuite, sans bloquer le départ, pour la première célébration */
const LATER = ['./ui/ach-quest.png', './ui/ach-inventory.png', './ui/ach-map.png', './ui/ach-tavern.png']

/** Écran « Appuyer pour commencer » : précharge les images puis lance le jeu */
export default function PressStart({ open, onStart }: { open: boolean; onStart: () => void }) {
  const [loaded, setLoaded] = useState(0)
  const { play } = useGame()
  const btn = useRef<HTMLButtonElement>(null)
  const ready = loaded >= ASSETS.length

  useEffect(() => {
    ASSETS.forEach((src) => {
      const img = new Image()
      img.onload = img.onerror = () => setLoaded((n) => n + 1)
      img.src = src
    })
  }, [])

  useEffect(() => {
    if (open) return
    LATER.forEach((src) => {
      new Image().src = src
    })
  }, [open])

  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    btn.current?.focus()
    return () => {
      document.body.style.overflow = ''
    }
  }, [open])

  const start = () => {
    play('select')
    onStart()
  }

  // Lancement automatique : dès que les images sont prêtes (petite pause pour voir le logo),
  // ou au bout de 3 s si le réseau est lent. Un clic ou Entrée lance aussi tout de suite.
  useEffect(() => {
    if (!open) return
    const id = window.setTimeout(onStart, ready ? 600 : 3000)
    return () => window.clearTimeout(id)
  }, [open, ready, onStart])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-night px-6"
          exit={{ opacity: 0 }}
          transition={{ duration: 0.7 }}
        >
          <button
            ref={btn}
            type="button"
            onClick={start}
            className="absolute inset-0 h-full w-full cursor-pointer"
            aria-label="Commencer l’aventure"
          />
          <div className="pointer-events-none relative flex flex-col items-center text-center">
            <motion.img
              src="./ui/logo.webp"
              alt="The React Crafter"
              className="w-[min(70vw,360px)] drop-shadow-[0_10px_30px_rgba(221,201,68,0.25)]"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1 }}
            />
            <div className="mt-10 h-2 w-56 overflow-hidden rounded-full border-2 border-parchment/30">
              <motion.div
                className="h-full bg-moss"
                animate={{ width: `${(loaded / ASSETS.length) * 100}%` }}
                transition={{ duration: 0.4 }}
              />
            </div>
            <p className={`mt-6 font-display text-xl tracking-wide text-parchment ${ready ? 'blink' : 'opacity-60'}`}>
              {ready ? 'C’est parti !' : 'Chargement du monde…'}
            </p>{' '}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
