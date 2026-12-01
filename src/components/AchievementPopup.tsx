import { useEffect, useRef } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ACHIEVEMENTS } from '../data/achievements'
import { useGame } from '../game/GameContext'
import { useDialogFocus } from '../hooks/useDialogFocus'
import { STAR_PATH } from './starPath'

/** Étoile à 4 branches (même forme que sur les boutons) */
function Star({ className, delay = 0 }: { className: string; delay?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.svg
      viewBox="0 0 20 20"
      aria-hidden="true"
      className={`absolute ${className}`}
      initial={{ scale: 0, opacity: 0 }}
      animate={reduce ? { scale: 1, opacity: 1 } : { scale: [0, 1.2, 0.8, 1], opacity: [0, 1, 0.6, 1] }}
      transition={reduce ? { duration: 0 } : { delay: 0.5 + delay, duration: 1.6, repeat: Infinity, repeatType: 'reverse' }}
    >
      <path
        d={STAR_PATH}
        fill="var(--gold)"
        stroke="var(--ink)"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </motion.svg>
  )
}

/** Célébration plein écran quand un succès est débloqué (façon « Level up ») */
export default function AchievementPopup() {
  const { celebrating, celebratingRank, closeCelebration, unlocked } = useGame()
  const reduce = useReducedMotion()
  const closeRef = useRef<HTMLButtonElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)
  useDialogFocus(celebrating, dialogRef, closeRef)
  const a = ACHIEVEMENTS.find((x) => x.id === celebrating)

  useEffect(() => {
    if (!celebrating) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault()
        closeCelebration()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [celebrating, closeCelebration])

  return (
    <AnimatePresence mode="wait">
      {a && (
        <motion.div
          key={a.id}
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="celebration-title"
          className="fixed inset-0 z-[70] flex flex-col items-center [justify-content:safe_center] overflow-x-hidden overflow-y-auto bg-[radial-gradient(ellipse_at_50%_40%,rgba(11,63,51,0.85),rgba(3,18,14,0.95)_70%)] px-6 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={closeCelebration}
        >
          {/* Titre */}
          <motion.h2
            id="celebration-title"
            className="title-3d text-center text-[clamp(2.4rem,9vw,4.5rem)] leading-none"
            initial={{ opacity: 0, y: -30, scale: 0.6 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.1 }}
          >
            Succès débloqué !
          </motion.h2>

          {/* Médaillon + rayons */}
          <div className="relative mt-8 grid h-72 w-72 place-items-center sm:h-80 sm:w-80 [@media(max-height:760px)]:mt-2 [@media(max-height:760px)]:h-56 [@media(max-height:760px)]:w-56">
            <motion.div
              aria-hidden="true"
              className="absolute inset-[-20%] rounded-full bg-[repeating-conic-gradient(from_0deg,rgba(221,201,68,0.28)_0deg_6deg,transparent_6deg_18deg)] [mask-image:radial-gradient(circle,#000_25%,transparent_68%)]"
              initial={{ opacity: 0, scale: 0.4 }}
              animate={{ opacity: 1, scale: 1, rotate: reduce ? 0 : 360 }}
              transition={{
                opacity: { duration: 0.6, delay: 0.25 },
                scale: { duration: 0.6, delay: 0.25 },
                rotate: { duration: 40, repeat: Infinity, ease: 'linear' },
              }}
            />
            <div aria-hidden="true" className="absolute inset-[18%] rounded-full bg-[radial-gradient(circle,rgba(221,201,68,0.55),transparent_70%)] blur-xl" />

            <motion.div
              className="relative grid h-44 w-44 place-items-center rounded-full border-4 border-gold bg-[radial-gradient(circle_at_40%_35%,#f6e892,var(--gold)_55%,#9c8b1f)] shadow-[0_0_0_4px_var(--ink),0_0_40px_8px_rgba(221,201,68,0.5)] sm:h-48 sm:w-48 [@media(max-height:760px)]:h-36 [@media(max-height:760px)]:w-36"
              initial={{ scale: 0, rotate: -25 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 200, damping: 12, delay: 0.3 }}
            >
              <span aria-hidden="true" className="absolute inset-2 rounded-full border-2 border-forest/50" />
              <img src={a.image} alt="" className="relative h-32 w-32 drop-shadow-[0_6px_8px_rgba(0,0,0,0.35)] sm:h-36 sm:w-36 [@media(max-height:760px)]:h-24 [@media(max-height:760px)]:w-24" />
            </motion.div>

            <Star className="left-[12%] top-[14%] h-7 w-7" />
            <Star className="right-[10%] top-[22%] h-5 w-5" delay={0.3} />
            <Star className="bottom-[16%] left-[16%] h-5 w-5" delay={0.6} />
            <Star className="bottom-[12%] right-[15%] h-8 w-8" delay={0.15} />
          </div>

          {/* Nom + progression */}
          <motion.div
            className="text-center"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55, duration: 0.4 }}
          >
            <p className="font-display text-3xl text-parchment sm:text-4xl">{a.title}</p>
            <p className="mt-1 text-sm font-semibold text-parchment/70">{a.hint}</p>
            <p className="mt-4 font-display text-2xl text-mosslight [@media(max-height:760px)]:mt-2">
              {celebratingRank - 1} <span className="text-parchment/60">→</span> {celebratingRank}
              <span className="text-base text-parchment/60"> / {ACHIEVEMENTS.length}</span>
            </p>
          </motion.div>

          {/* Bandeau : le journal des succès */}
          <motion.div
            className="relative mt-8 w-full max-w-xl py-4 [@media(max-height:760px)]:mt-4 [@media(max-height:760px)]:py-3"
            initial={{ opacity: 0, scaleX: 0.6 }}
            animate={{ opacity: 1, scaleX: 1 }}
            transition={{ delay: 0.7, duration: 0.4 }}
          >
            <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-[linear-gradient(90deg,transparent,var(--gold),transparent)]" />
            <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-px bg-[linear-gradient(90deg,transparent,var(--gold),transparent)]" />
            <p className="text-center font-display text-sm uppercase tracking-[0.2em] text-parchment/85">Journal de l’aventurier</p>
            <ul className="mt-3 flex justify-center gap-3">
              {ACHIEVEMENTS.map((x) => {
                const ok = unlocked.has(x.id)
                const current = x.id === a.id
                return (
                  <li
                    key={x.id}
                    className={`grid h-14 w-14 place-items-center rounded-lg border-2 sm:h-16 sm:w-16 ${
                      current
                        ? 'border-gold bg-[linear-gradient(180deg,#f6e892,var(--gold))] shadow-[0_0_14px_rgba(221,201,68,0.6)]'
                        : ok
                          ? 'border-gold/60 bg-forest'
                          : 'border-gold/25 bg-night'
                    }`}
                  >
                    <img src={x.image} alt="" className={`h-10 w-10 sm:h-11 sm:w-11 ${ok ? '' : 'opacity-30 grayscale'}`} />
                  </li>
                )
              })}
            </ul>
          </motion.div>

          <button
            ref={closeRef}
            type="button"
            onClick={closeCelebration}
            className="blink mt-8 font-bold text-parchment/80 [@media(max-height:760px)]:mt-4"
          >
            Touche l’écran pour fermer
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
