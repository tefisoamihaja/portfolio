import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { profile } from '../data/content'
import { useGame } from '../game/GameContext'
import ContactIcon, { type ContactId } from './ContactIcon'

type Action = {
  id: ContactId
  label: string
  href: string
  external?: boolean
  download?: boolean
}

/**
 * Boutons flottants à droite : WhatsApp, email et téléchargement du CV.
 * Sur mobile, ils sont repliés derrière un seul bouton.
 */
export default function ContactDock({ visible }: { visible: boolean }) {
  const { play } = useGame()
  const reduce = useReducedMotion()
  const [hover, setHover] = useState<string | null>(null)
  const [open, setOpen] = useState(false) // mobile seulement
  const nav = useRef<HTMLElement>(null)
  const toggle = useRef<HTMLButtonElement>(null)

  // Menu déplié : se ferme avec Échap (le focus revient au bouton) ou en touchant ailleurs
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      setOpen(false)
      toggle.current?.focus()
    }
    const onPointer = (e: PointerEvent) => {
      if (!nav.current?.contains(e.target as Node)) setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    window.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('pointerdown', onPointer)
    }
  }, [open])

  const message = `Bonjour ${profile.name}, j’ai vu votre portfolio et je souhaiterais échanger avec vous.`
  const actions: Action[] = [
    profile.whatsapp && {
      id: 'whatsapp' as const,
      label: 'Discuter sur WhatsApp',
      href: `https://wa.me/${profile.whatsapp}?text=${encodeURIComponent(message)}`,
      external: true,
    },
    {
      id: 'email' as const,
      label: `Écrire à ${profile.email}`,
      href: `mailto:${profile.email}?subject=${encodeURIComponent('Contact depuis votre portfolio')}`,
    },
    profile.cv && {
      id: 'cv' as const,
      label: 'Télécharger mon CV (PDF)',
      href: profile.cv,
      download: true,
    },
  ].filter(Boolean) as Action[]

  return (
    <AnimatePresence>
      {visible && (
        <motion.nav
          ref={nav}
          aria-label="Me contacter"
          // mobile : en bas à droite pour ne pas couvrir le contenu ; grand écran : centré à droite
          className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-[max(0.75rem,env(safe-area-inset-right))] z-40 sm:bottom-auto sm:right-[max(1rem,env(safe-area-inset-right))] sm:top-1/2 sm:-translate-y-1/2"
          initial={reduce ? false : { opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 60 }}
          transition={{ type: 'spring', stiffness: 220, damping: 22, delay: reduce ? 0 : 1.8 }}
        >
          <ul id="contact-actions" className={`${open ? 'flex' : 'hidden'} flex-col gap-3 sm:flex`}>
            {actions.map((a) => (
              <li key={a.id} className="relative flex items-center justify-end">
                {/* Étiquette qui glisse à gauche au survol / focus (grand écran) */}
                <AnimatePresence>
                  {hover === a.id && (
                    <motion.span
                      aria-hidden="true"
                      className="parchment pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-extrabold text-ink sm:block"
                      initial={reduce ? false : { opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: 10 }}
                      transition={{ duration: 0.15 }}
                    >
                      {a.label}
                    </motion.span>
                  )}
                </AnimatePresence>

                <a
                  href={a.href}
                  {...(a.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  {...(a.download ? { download: '' } : {})}
                  aria-label={a.external ? `${a.label} (nouvel onglet)` : a.label}
                  title={a.label}
                  onClick={() => {
                    play('select')
                    setOpen(false)
                  }}
                  onMouseEnter={() => setHover(a.id)}
                  onMouseLeave={() => setHover(null)}
                  onFocus={() => setHover(a.id)}
                  onBlur={() => setHover(null)}
                  className="chunky grid h-12 w-12 place-items-center rounded-xl bg-parchment text-ink"
                >
                  <ContactIcon id={a.id} />
                </a>
              </li>
            ))}
          </ul>
          <button
            ref={toggle}
            type="button"
            aria-expanded={open}
            aria-controls="contact-actions"
            aria-label="Options de contact"
            onClick={() => {
              play('select')
              setOpen((o) => !o)
            }}
            className={`chunky grid h-12 w-12 place-items-center rounded-xl text-ink sm:hidden ${open ? 'mt-3 bg-gold' : 'bg-parchment'}`}
          >
            {open ? (
              <svg viewBox="0 0 24 24" aria-hidden="true" className="h-7 w-7">
                <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
              </svg>
            ) : (
              <ContactIcon id="email" />
            )}
          </button>
        </motion.nav>
      )}
    </AnimatePresence>
  )
}
