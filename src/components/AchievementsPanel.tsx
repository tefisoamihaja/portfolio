import { useEffect, useRef } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ACHIEVEMENTS } from '../data/achievements'
import { useGame } from '../game/GameContext'
import { useDialogFocus } from '../hooks/useDialogFocus'

/** Panneau des succès, ouvert depuis le HUD */
export default function AchievementsPanel({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { unlocked } = useGame()
  const panelRef = useRef<HTMLDivElement>(null)
  const closeRef = useRef<HTMLButtonElement>(null)
  useDialogFocus(open, panelRef, closeRef)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-50 grid place-items-center bg-black/75 p-5 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ach-title"
            className="quest-panel w-full max-w-3xl"
            initial={{ scale: 0.85, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 20 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="max-h-[86dvh] overflow-y-auto px-5 pb-8 pt-6 sm:px-10 sm:pb-10">
              {/* En-tête */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <img src="./ui/achievements.png" alt="" className="h-11 w-11" />
                  <div className="leading-tight">
                    <p className="font-display text-xs uppercase tracking-[0.2em] text-gold/80">Journal de l’aventurier</p>
                    <h2 id="ach-title" className="font-display text-2xl text-parchment">
                      Succès
                    </h2>
                  </div>
                </div>
                <button ref={closeRef} type="button" onClick={onClose} className="btn btn-secondary btn-sm mr-3 shrink-0 whitespace-nowrap">
                  ‹ Retour
                </button>
              </div>

              {/* Compteur + piste de progression */}
              <div className="mt-7 flex items-center gap-4 sm:gap-6">
                <div className="flex shrink-0 flex-col items-center">
                  <div className="grid h-20 w-20 place-items-center rounded-full tex-green border-[3px] border-gold shadow-[0_0_0_3px_var(--ink),0_0_18px_rgba(221,201,68,0.35)] sm:h-24 sm:w-24">
                    <span className="font-display text-4xl text-mosslight [-webkit-text-stroke:1.5px_var(--ink)] [paint-order:stroke_fill] sm:text-5xl">
                      {unlocked.size}
                    </span>
                  </div>
                  <span className="-mt-3 rounded-full border-2 border-gold bg-ink px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-parchment">
                    Débloqués
                  </span>
                </div>

                <ol className="flex flex-1 items-start" aria-label={`${unlocked.size} succès sur ${ACHIEVEMENTS.length}`}>
                  {Array.from({ length: ACHIEVEMENTS.length + 1 }, (_, n) => {
                    const reached = unlocked.size >= n
                    return (
                      <li key={n} className={`flex items-start ${n === 0 ? '' : 'flex-1'}`}>
                        {n > 0 && (
                          <span aria-hidden="true" className="relative mt-[13px] h-0.5 flex-1">
                            <span className={`absolute inset-0 ${reached ? 'bg-gold' : 'bg-gold/30'}`} />
                            <span
                              className={`absolute -right-0.5 top-1/2 h-2 w-2 -translate-y-1/2 rotate-45 border-r-2 border-t-2 ${reached ? 'border-gold' : 'border-gold/30'}`}
                            />
                          </span>
                        )}
                        <span className="flex w-8 shrink-0 flex-col items-center">
                          {n === 0 ? (
                            <span aria-hidden="true" className="mt-[9px] h-2.5 w-2.5 rounded-full bg-gold" />
                          ) : (
                            <span
                              aria-hidden="true"
                              className={`grid h-7 w-7 place-items-center rounded-full border-2 ${
                                reached
                                  ? 'border-ink bg-gold text-forest shadow-[0_0_10px_rgba(221,201,68,0.6)]'
                                  : 'border-gold/40 bg-ink/60'
                              }`}
                            >
                              {reached && (
                                <svg
                                  viewBox="0 0 16 16"
                                  className="h-3.5 w-3.5 fill-none stroke-current"
                                  strokeWidth="2.6"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                >
                                  <path d="M3.5 8.5l3 3 6-7" />
                                </svg>
                              )}
                            </span>
                          )}
                          <span className={`mt-1.5 text-xs font-bold ${reached ? 'text-parchment' : 'text-parchment/75'}`}>{n}</span>
                        </span>
                      </li>
                    )
                  })}
                </ol>
              </div>

              {/* Succès */}
              <ul className="mt-8 grid gap-x-8 gap-y-5 pl-3 sm:grid-cols-2">
                {ACHIEVEMENTS.map((a) => {
                  const ok = unlocked.has(a.id)
                  return (
                    <li
                      key={a.id}
                      className={`quest-row relative flex min-h-[68px] items-center gap-3 rounded-lg py-2 pl-14 pr-3 ${ok ? 'is-done' : ''}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`absolute -left-4 top-1/2 grid h-14 w-14 -translate-y-1/2 place-items-center rounded-full border-[3px] text-2xl ${
                          ok
                            ? 'tex-paper border-gold shadow-[0_0_0_2px_var(--ink),0_0_12px_rgba(221,201,68,0.55)]'
                            : 'border-gold/55 bg-night grayscale'
                        }`}
                      >
                        <img src={a.image} alt="" draggable={false} className={`h-11 w-11 ${ok ? '' : 'opacity-35 grayscale'}`} />
                      </span>
                      <div className="min-w-0 flex-1 leading-tight">
                        <p className={`font-display text-lg ${ok ? 'text-forest' : 'text-parchment'}`}>{ok ? a.title : '???'}</p>
                        <p className={`text-xs font-semibold ${ok ? 'text-forest/80' : 'text-parchment/75'}`}>{a.hint}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full px-3 py-0.5 text-xs font-extrabold ${
                          ok ? 'bg-forest text-mosslight' : 'border border-gold/40 text-parchment/75'
                        }`}
                      >
                        {ok ? '1/1' : '0/1'}
                      </span>
                    </li>
                  )
                })}
              </ul>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
