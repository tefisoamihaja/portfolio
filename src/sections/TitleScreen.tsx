import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, useScroll, useTransform } from 'framer-motion'
import FrameButton from '../components/FrameButton'
import { profile } from '../data/content'

const MENU = [
  { label: 'Commencer l’aventure', href: '#personnage', variant: 'primary', width: 'w-[min(80vw,300px)]' },
  { label: 'Contact', href: '#taverne', variant: 'secondary', width: 'w-[min(64vw,220px)]' },
] as const

function GitHubIcon() {
  return (
    <svg viewBox="0 0 16 16" aria-hidden="true" className="h-5 w-5 fill-current">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
    </svg>
  )
}

// Lucioles placées de façon déterministe
const FIREFLIES = Array.from({ length: 16 }, (_, i) => ({
  left: `${(i * 37 + 11) % 100}%`,
  top: `${(i * 53 + 23) % 85}%`,
  dx: `${((i * 17) % 60) - 30}px`,
  dy: `${((i * 29) % 50) - 25}px`,
  t: `${6 + (i % 5)}s`,
  d: `${(i % 7) * -1.3}s`,
}))

export default function TitleScreen({ started }: { started: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const video = useRef<HTMLVideoElement>(null)
  const reduce = useReducedMotion()
  const inView = useInView(ref, { amount: 0.5 })
  // -1 : aucun bouton sélectionné (ils restent blancs)
  const [active, setActive] = useState(-1)


  // Parallaxe au défilement
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const scrollY = useTransform(scrollYProgress, [0, 1], ['0%', '25%'])


  // Vidéo en pause quand l'écran titre n'est plus visible (processeur, batterie)
  useEffect(() => {
    const el = video.current
    if (!el) return
    const io = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) el.play().catch(() => {}) // lecture automatique refusée : l'affiche reste visible
      else el.pause()
    })
    io.observe(el)
    return () => io.disconnect()
  }, [reduce])

  // Menu au clavier : ↑ ↓ puis Entrée
  useEffect(() => {
    if (!started || !inView) return
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const next = active < 0 ? 0 : (active + (e.key === 'ArrowDown' ? 1 : MENU.length - 1)) % MENU.length
        setActive(next)
        ref.current?.querySelectorAll<HTMLAnchorElement>('nav a')[next]?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [started, inView, active])

  return (
    <section
      ref={ref}
      id="top"
      className="relative isolate flex min-h-[100svh] items-center overflow-hidden"
    >
      {/* Décor */}
      <motion.div className="absolute inset-[-4%] -z-20 overflow-hidden" style={{ y: reduce ? 0 : scrollY }}>
        {reduce ? (
          // Animations réduites : image fixe
          <motion.img
            src="./ui/hero-bg.jpg"
            alt=""
            className="h-full w-full object-cover"
            initial={{ opacity: 0 }}
            animate={started ? { opacity: 1 } : {}}
            transition={{ duration: 0 }}
          />
        ) : (
          // Vidéo en boucle, muette (pas de piste son jouée) ; l'image fixe sert d'affiche pendant le chargement.
          // Hauteur 112 % calée en haut : le bas de l'élément (où se trouve le filigrane « Kling AI »)
          // sort du cadre, quel que soit le format d'écran. Cadrage horizontal à 70 % en paysage, 90 % en
          // portrait pour garder le cavalier visible. Sur les écrans ultra-larges, la vidéo est remontée
          // (80 %) pour que le filigrane reste hors cadre.
          // Le zoom d'entrée est une transition CSS sur un conteneur dédié : elle tourne sur la carte
          // graphique, donc reste fluide même pendant le décodage de la vidéo.
          <div
            className="absolute inset-0 transition-transform will-change-transform"
            style={{
              transform: `scale(${started ? 1.04 : 1.12})`,
              transitionDuration: '1.8s',
              transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            <motion.video
              ref={video}
              src="./ui/hero-bg.mp4"
              poster="./ui/hero-bg.jpg"
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              aria-hidden="true"
              className="absolute left-0 top-0 h-[112%] w-full object-cover object-[70%_100%] portrait:object-[90%_100%] [@media(min-aspect-ratio:21/9)]:object-[70%_80%]"
              initial={{ opacity: 0 }}
              animate={started ? { opacity: 1 } : {}}
              transition={{ duration: 1.8, ease: 'easeOut' }}
            />
          </div>
        )}
      </motion.div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_70%_75%_at_0%_100%,rgba(0,0,0,0.7)_0%,rgba(0,0,0,0.35)_45%,transparent_75%),linear-gradient(to_right,rgba(0,0,0,0.72)_0%,rgba(0,0,0,0.5)_35%,rgba(0,0,0,0.2)_58%,transparent_72%),linear-gradient(to_bottom,transparent_82%,var(--night)_100%)]"
      />
      <div aria-hidden="true" className="absolute inset-0 -z-10">
        {FIREFLIES.map((f, i) => (
          <span
            key={i}
            className="firefly"
            style={{ left: f.left, top: f.top, ['--dx' as string]: f.dx, ['--dy' as string]: f.dy, ['--t' as string]: f.t, ['--d' as string]: f.d }}
          />
        ))}
      </div>

      {/* GitHub */}
      <motion.div
        className="absolute left-[max(0.75rem,env(safe-area-inset-left))] top-3 z-10 sm:left-[max(1rem,env(safe-area-inset-left))]"
        initial={{ opacity: 0, y: -20 }}
        animate={started ? { opacity: 1, y: 0 } : {}}
        transition={{ delay: 1.6, duration: 0.5 }}
      >
        <a
          href={profile.github}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub (nouvel onglet)"
          className="btn btn-secondary btn-sm"
        >
          <GitHubIcon />
          <span>GitHub</span>
        </a>
      </motion.div>

      {/* Logo + menu */}
      <div className="mx-auto w-full max-w-6xl px-5 pb-16 pt-24 sm:px-10">
      <div className="mx-auto flex w-fit max-w-full flex-col items-center text-center sm:mx-0">
        <motion.div className="max-sm:relative max-sm:z-10">
          <motion.img
            src="./ui/logo.webp"
            alt="The React Crafter"
            width={900}
            height={440}
            className="w-[min(84vw,460px,70svh)] drop-shadow-[0_14px_30px_rgba(0,0,0,0.55)]"
            initial={{ opacity: 0, y: -30, scale: 0.9 }}
            animate={started ? { opacity: 1, y: reduce ? 0 : [0, -8, 0], scale: 1 } : {}}
            transition={{
              opacity: { duration: 0.8, delay: 0.5 },
              scale: { duration: 0.8, delay: 0.5 },
              y: { duration: 4, repeat: Infinity, ease: 'easeInOut', delay: 1.3 },
            }}
          />
        </motion.div>

        <motion.h1
          className="hero-tagline mt-5 font-display text-[clamp(1.1rem,3.4vw,1.5rem)] tracking-wide leading-snug text-parchment [text-shadow:0_2px_6px_rgba(0,0,0,0.9)]"
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : {}}
          transition={{ delay: 1.1, duration: 0.8 }}
        >
          {profile.name}, développeur front-end React
          <br />
          forge des interfaces web interactives.
        </motion.h1>

        <nav aria-label="Menu principal" className="mt-8 flex flex-col items-center gap-4">
          {MENU.map((m, i) => (
            <motion.div
              key={m.href}
              initial={{ opacity: 0, y: 20 }}
              animate={started ? { opacity: 1, y: 0 } : {}}
              transition={{ delay: 1.4 + i * 0.12, type: 'spring', stiffness: 140, damping: 14 }}
            >
              <FrameButton
                href={m.href}
                variant={m.variant}
                size="lg"
                className={m.width}
                active={active === i}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(-1)}
                onFocus={() => setActive(i)}
              >
                {m.label}
              </FrameButton>
            </motion.div>
          ))}
        </nav>

        <motion.p
          className="mt-6 hidden text-sm font-semibold text-parchment/70 [text-shadow:0_1px_4px_#000] md:block"
          initial={{ opacity: 0 }}
          animate={started ? { opacity: 1 } : {}}
          transition={{ delay: 2.2 }}
        >
          ↑ ↓ pour choisir · Entrée pour valider
        </motion.p>
      </div>
      </div>
    </section>
  )
}
