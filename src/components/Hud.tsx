import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { AnimatePresence, motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'
import { ACHIEVEMENTS } from '../data/achievements'
import { useGame } from '../game/GameContext'
import { profile } from '../data/content'
import AchievementsPanel from './AchievementsPanel'

const LINKS = [
  { href: '#personnage', label: 'Personnage' },
  { href: '#quetes', label: 'Quêtes' },
  { href: '#inventaire', label: 'Inventaire' },
  { href: '#carte', label: 'Carte' },
  { href: '#recrutement', label: 'Recrutement' },
  { href: '#taverne', label: 'Taverne' },
]

/** Étoile à 4 branches posée sur les côtés du bouton actif */
function Sparkle({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 ${className}`}>
      <path
        d="M10 1c.6 4.5 2.5 7.4 9 9-6.5 1.6-8.4 4.5-9 9-.6-4.5-2.5-7.4-9-9 6.5-1.6 8.4-4.5 9-9z"
        fill="var(--gold)"
        stroke="var(--ink)"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconButton({ label, onClick, children, badge }: { label: string; onClick: () => void; children: ReactNode; badge?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="chunky relative grid h-11 w-11 place-items-center rounded-xl bg-parchment text-xl text-ink"
    >
      {children}
      {badge && (
        <span className="absolute -right-2 -top-2 rounded-full border-2 border-ink bg-gold px-1.5 text-[11px] font-extrabold leading-4 text-ink">
          {badge}
        </span>
      )}
    </button>
  )
}

export default function Hud({ visible }: { visible: boolean }) {
  const { soundOn, toggleSound, unlocked, play } = useGame()
  const [panel, setPanel] = useState(false)
  const closePanel = useCallback(() => setPanel(false), [])
  const [scrolled, setScrolled] = useState(false)
  const [current, setCurrent] = useState('')
  const navRef = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll()
  const xp = useSpring(scrollYProgress, { stiffness: 120, damping: 24 })

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > window.innerHeight * 0.7)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Chapitre en cours
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setCurrent('#' + e.target.id)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    LINKS.forEach((l) => {
      const el = document.querySelector(l.href)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  // Sur petit écran, la barre défile pour garder le chapitre en cours visible
  useEffect(() => {
    const nav = navRef.current
    const link = nav?.querySelector('[aria-current]')
    if (!nav || !link || nav.scrollWidth <= nav.clientWidth) return
    const n = nav.getBoundingClientRect()
    const l = link.getBoundingClientRect()
    nav.scrollTo({ left: nav.scrollLeft + l.left - n.left - (n.width - l.width) / 2, behavior: reduce ? 'auto' : 'smooth' })
  }, [current, scrolled, reduce])

  // Rappel « meilleure expérience avec le son » : 3 s après le début,
  // puis toutes les 45 s, tant que le son est coupé
  const [soundHint, setSoundHint] = useState(false)
  useEffect(() => {
    if (!visible || soundOn) {
      setSoundHint(false)
      return
    }
    let hide: number | undefined
    const show = () => {
      setSoundHint(true)
      window.clearTimeout(hide)
      hide = window.setTimeout(() => setSoundHint(false), 6000)
    }
    const first = window.setTimeout(show, 3000)
    const every = window.setInterval(show, 45000)
    return () => {
      window.clearTimeout(first)
      window.clearInterval(every)
      window.clearTimeout(hide)
    }
  }, [visible, soundOn])

  if (!visible) return null

  return (
    <>
      {/* Barre du haut, visible après l'écran titre */}
      <AnimatePresence>
        {scrolled && (
          <motion.header
            initial={{ y: -90 }}
            animate={{ y: 0 }}
            exit={{ y: -90 }}
            transition={{ type: 'spring', stiffness: 220, damping: 26 }}
            className="fixed inset-x-0 top-0 z-30 border-b-[3px] border-ink bg-forest/95 pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] backdrop-blur"
          >
            <div className="mx-auto flex h-[68px] max-w-6xl items-center gap-4 px-4 pr-32 sm:pr-36">
              <a href="#top" className="flex shrink-0 items-center" aria-label={`${profile.name} — retour en haut`}>
                <img src="./ui/logo.webp" alt="" className="h-10 w-auto" />
              </a>
              <nav ref={navRef} aria-label="Chapitres" className="slim-scroll flex min-w-0 items-center gap-3 overflow-x-auto px-3 py-3">
                {LINKS.map((l) => {
                  const on = current === l.href
                  return (
                    <a
                      key={l.href}
                      href={l.href}
                      onClick={() => play('select')}
                      aria-current={on ? 'true' : undefined}
                      className={`relative flex shrink-0 items-center gap-2 rounded-full border-2 px-3.5 py-1.5 text-sm font-extrabold transition-[color,background,box-shadow] duration-200 ${
                        on
                          ? 'border-ink bg-[linear-gradient(180deg,#f3e48c_0%,var(--gold)_100%)] text-forest shadow-[0_0_0_2px_var(--gold),0_0_14px_3px_rgba(221,201,68,0.55)]'
                          : 'border-transparent text-parchment hover:text-mosslight'
                      }`}
                    >
                      {on && (
                        <>
                          <Sparkle className="-left-[9px]" />
                          <Sparkle className="-right-[9px]" />
                        </>
                      )}
                      {l.label}
                    </a>
                  )
                })}
              </nav>
            </div>
            {/* Barre d'XP = progression dans la page */}
            <div className="absolute inset-x-0 -bottom-[3px] h-[6px] bg-ink" aria-hidden="true">
              <motion.div className="h-full origin-left bg-gradient-to-r from-moss to-gold" style={{ scaleX: xp }} />
            </div>
          </motion.header>
        )}
      </AnimatePresence>

      {/* Boutons flottants : son + succès */}
      <div className="fixed right-[max(0.75rem,env(safe-area-inset-right))] top-3 z-40 flex gap-2 sm:right-[max(1rem,env(safe-area-inset-right))]">
        <IconButton label={soundOn ? 'Couper le son' : 'Activer le son'} onClick={toggleSound}>
          <img src={soundOn ? './ui/sound-on.png' : './ui/sound-off.png'} alt="" className="h-9 w-9" draggable={false} />
        </IconButton>
        <IconButton
          label={`Succès : ${unlocked.size} sur ${ACHIEVEMENTS.length}`}
          onClick={() => {
            play('open')
            setPanel(true)
          }}
          badge={`${unlocked.size}/${ACHIEVEMENTS.length}`}
        >
          <img src="./ui/achievements.png" alt="" className="h-9 w-9" draggable={false} />
        </IconButton>
      </div>

      {/* Bulle de rappel pour le son */}
      <div className="fixed right-[max(0.75rem,env(safe-area-inset-right))] top-[68px] z-40 sm:right-[max(1rem,env(safe-area-inset-right))]">
        <AnimatePresence>
          {soundHint && (
            <motion.div
              initial={{ opacity: 0, y: -8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 300, damping: 22 }}
              className="parchment relative flex items-center gap-2 rounded-2xl py-2 pl-3 pr-2 text-sm font-bold"
            >
              {/* pointe vers le bouton du son */}
              <span aria-hidden="true" className="absolute -top-[9px] right-[66px] h-4 w-4 rotate-45 border-l-[3px] border-t-[3px] border-ink bg-parchment" />
              <button
                type="button"
                onClick={() => {
                  toggleSound()
                  setSoundHint(false)
                }}
                className="relative flex items-center gap-2 text-left"
              >
                <img src="./ui/sound-on.png" alt="" className="h-7 w-7" />
                <span>Meilleure expérience avec le son</span>
              </button>
              <button
                type="button"
                onClick={() => setSoundHint(false)}
                aria-label="Fermer le rappel du son"
                className="relative grid h-6 w-6 place-items-center rounded-full text-base leading-none text-inksoft hover:bg-ink/10"
              >
                ×
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Panneau des succès */}
      <AchievementsPanel open={panel} onClose={closePanel} />
    </>
  )
}
