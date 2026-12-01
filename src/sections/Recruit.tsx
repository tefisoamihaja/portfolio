import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import ChapterTitle from '../components/ChapterTitle'
import SectionFoliage from '../components/Foliage'
import LivingAvatar from '../components/LivingAvatar'
import WoodBoard from '../components/WoodBoard'
import { profile, quickFacts } from '../data/content'

type Pin = { top?: string; left?: string; right?: string; bottom?: string }

/** Un papier (paper-card.webp du site) épinglé sur le panneau, légèrement de travers */
function PinnedNote({
  children,
  rotate,
  pins,
  delay = 0,
  className = '',
  outside,
}: {
  children: ReactNode
  rotate: number
  pins: Pin[]
  delay?: number
  className?: string
  /** élément posé par-dessus le papier (ex. sceau) */
  outside?: ReactNode
}) {
  const reduce = useReducedMotion()
  return (
    <motion.div
      className={`pinned ${className}`}
      initial={reduce ? false : { opacity: 0, y: -40, rotate: rotate * 3 }}
      whileInView={{ opacity: 1, y: 0, rotate }}
      whileHover={reduce ? undefined : { rotate: rotate * 0.3, scale: 1.03 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ type: 'spring', stiffness: 220, damping: 15, delay }}
      style={{ rotate }}
    >
      <div className="pinned-paper h-full">{children}</div>
      {pins.map((p, i) => (
        <span key={i} className="pin" style={p as CSSProperties} aria-hidden="true" />
      ))}
      {outside}
    </motion.div>
  )
}

/** Sceau de cire « Disponible » (vert mousse, comme les accents du site) */
function Seal() {
  const reduce = useReducedMotion()
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute -bottom-9 -right-3 z-20 grid h-20 w-20 place-items-center rounded-full border-[3px] border-ink bg-moss shadow-[0_4px_0_var(--ink)] sm:-right-8 sm:h-24 sm:w-24"
      initial={reduce ? false : { scale: 2.2, opacity: 0, rotate: -40 }}
      whileInView={{ scale: 1, opacity: 1, rotate: -14 }}
      viewport={{ once: true }}
      transition={{ type: 'spring', stiffness: 260, damping: 14, delay: 0.9 }}
    >
      <span className="absolute inset-[5px] rounded-full border-2 border-dashed border-ink/50" />
      <span className="text-center font-display leading-none text-ink">
        <span className="block text-[10px] tracking-[0.18em]">Héros</span>
        <span className="block text-base sm:text-lg">Disponible</span>
        <span className="mt-0.5 block text-[10px]">★ ★ ★</span>
      </span>
    </motion.div>
  )
}

const PIN_TOP = { top: '-4px', left: 'calc(50% - 10px)' }
/* Inclinaison et punaises de chaque papier d'info */
const NOTE_STYLES: { rotate: number; pins: Pin[] }[] = [
  { rotate: -3, pins: [PIN_TOP] },
  { rotate: 2.5, pins: [{ top: '6px', left: '8px' }, { top: '6px', right: '8px' }] },
  { rotate: 2, pins: [PIN_TOP] },
  { rotate: -2, pins: [{ top: '6px', left: '10px' }, { bottom: '8px', right: '10px' }] },
]

function InfoNote({ index }: { index: number }) {
  const f = quickFacts[index]
  const s = NOTE_STYLES[index]
  return (
    <PinnedNote rotate={s.rotate} pins={s.pins} delay={0.15 + index * 0.12}>
      <div className="px-1 pb-1 pt-2">
        <h3 className="pinned-title pb-1 text-2xl">{f.title}</h3>
        {f.tags ? (
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {f.tags.map((t) => (
              <li key={t} className="quest-tag">
                {t}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 flex items-center gap-2 text-lg font-extrabold leading-snug text-ink">
            {f.live && (
              <span className="relative flex h-3 w-3 shrink-0" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-moss opacity-70 motion-reduce:animate-none" />
                <span className="relative inline-flex h-3 w-3 rounded-full border-2 border-ink bg-moss" />
              </span>
            )}
            {f.value}
          </p>
        )}
        <p className="mt-2 text-sm italic leading-snug text-inksoft">{f.flavor}</p>
      </div>
    </PinnedNote>
  )
}

export default function Recruit() {
  const reduce = useReducedMotion()

  return (
    <section id="recrutement" className="forest-floor relative isolate overflow-hidden px-4 pb-24 pt-24 sm:px-6">
      <SectionFoliage section="recrutement" />
      <div className="mx-auto max-w-6xl">
        <ChapterTitle
          chapter="Chapitre V"
          title="Avis de recrutement"
          intro="Le panneau de la guilde : tout ce qu’il faut savoir avant d’engager cet aventurier."
        />

        <motion.div
          className="relative mx-auto max-w-5xl"
          initial={reduce ? false : { opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
        >
          {/* Planches dessinées, sans cadre */}
          <WoodBoard variant="wide" className="hidden lg:block" />
          <WoodBoard variant="medium" className="hidden md:block lg:hidden" />
          <WoodBoard variant="tall" className="md:hidden" />

          <div className="relative grid gap-8 px-6 py-12 sm:px-10 lg:grid-cols-[1fr_1.1fr_1fr] lg:items-center lg:gap-7 lg:px-12 lg:py-14">
            {/* Affiche centrale (en premier sur mobile) */}
            <div className="lg:order-2">
              <PinnedNote rotate={-1} pins={[PIN_TOP]} className="mx-auto max-w-[320px]" outside={<Seal />}>
                <div className="px-1 pb-10 pt-2 text-center lg:pb-4">
                  <p className="font-display text-sm uppercase tracking-[0.3em] text-inksoft">Avis à la guilde</p>
                  <p className="mt-1 font-display text-[2rem] leading-none text-ink">Aventurier à engager</p>
                  {/* Portrait encadré comme sur la fiche du personnage */}
                  <div className="role-portrait relative mx-auto mt-4 aspect-square w-44 overflow-hidden">
                    <LivingAvatar alt={`Portrait de ${profile.name}`} className="absolute bottom-0 left-1/2 aspect-square h-[108%] -translate-x-1/2" />
                  </div>
                  <p className="mt-3 font-display text-3xl leading-none text-ink">{profile.name}</p>
                  <p className="mt-1 text-sm font-extrabold uppercase tracking-wide text-leaf">Développeur front-end React</p>
                  <p className="mt-3 border-t-2 border-dashed border-ink/25 pt-2 text-sm italic text-inksoft">
                    Récompense : des interfaces claires, responsives et animées.
                  </p>
                </div>
              </PinnedNote>
            </div>

            {/* Papiers d'info : 2 à gauche, 2 à droite sur grand écran */}
            <div className="grid gap-8 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
              <InfoNote index={0} />
              <InfoNote index={1} />
            </div>
            <div className="grid gap-8 sm:grid-cols-2 lg:order-3 lg:grid-cols-1">
              <InfoNote index={2} />
              <InfoNote index={3} />
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}
