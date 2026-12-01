import { AnimatePresence, motion } from 'framer-motion'
import { useGame } from '../game/GameContext'

/** Notifications façon « Succès débloqué » */
export default function Toasts() {
  const { toasts } = useGame()
  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-1/2 z-[60] flex w-[min(92vw,360px)] -translate-x-1/2 flex-col gap-3 sm:left-4 sm:translate-x-0"
    >
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div
            key={t.key}
            layout
            initial={{ opacity: 0, y: 40, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, x: -60 }}
            transition={{ type: 'spring', stiffness: 300, damping: 22 }}
            className="parchment flex items-center gap-3 rounded-2xl p-3"
          >
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border-2 border-ink bg-gold">
              <img src={t.icon} alt="" draggable={false} className="h-10 w-10 object-contain" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-leaf">{t.title}</p>
              <p className="font-display text-lg leading-tight">{t.text}</p>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}
