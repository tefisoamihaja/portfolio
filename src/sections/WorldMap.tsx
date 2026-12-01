import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import ChapterTitle from '../components/ChapterTitle'
import Card3D from '../components/Card3D'
import SectionFoliage from '../components/Foliage'
import { journey } from '../data/content'
import { useGame } from '../game/GameContext'
import type { MapPosition } from '../types'

const KIND_COLOR = {
  Formation: 'bg-sky',
  Expérience: 'bg-gold',
  'Aujourd’hui': 'bg-mosslight',
} as const

/** Étoiles au-dessus d'un lieu visité : 3 pour un diplôme, 2 pour une expérience */
const KIND_STARS = { Formation: 3, Expérience: 2, 'Aujourd’hui': 3 } as const

/** Repère de la carte : 100 × 60, étiré à la taille du cadre (2/1, ou 7/3 sur grand écran) */
const W = 100
const H = 60

const pct = ([x, y]: MapPosition) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` })

/** Courbe douce entre deux étapes (pour le chemin en pointillés) */
function segment(a: MapPosition, b: MapPosition) {
  const mx = (a[0] + b[0]) / 2
  return `M${a[0]} ${a[1]} C${mx} ${a[1]} ${mx} ${b[1]} ${b[0]} ${b[1]}`
}

function Star({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" aria-hidden="true" className={className}>
      <path
        d="M10 1.8l2.5 5.1 5.6.8-4 3.9.9 5.6-5-2.6-5 2.6.9-5.6-4-3.9 5.6-.8z"
        fill="var(--gold)"
        stroke="var(--ink)"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function WorldMap() {
  const reduce = useReducedMotion()
  const [sel, setSel] = useState(journey.length - 1)
  const [hover, setHover] = useState<number | null>(null)
  const { play, unlock } = useGame()
  const stop = journey[sel]
  const track = useRef<HTMLDivElement>(null)
  const nodes = useRef<(HTMLButtonElement | null)[]>([])

  // Garde le lieu sélectionné visible quand la carte défile (mobile)
  useEffect(() => {
    const box = track.current
    const node = nodes.current[sel]
    if (!box || !node || box.scrollWidth <= box.clientWidth) return
    const r = node.getBoundingClientRect()
    const b = box.getBoundingClientRect()
    box.scrollTo({ left: box.scrollLeft + r.left - b.left - b.width / 2 + r.width / 2, behavior: reduce ? 'auto' : 'smooth' })
  }, [sel, reduce])

  const go = (i: number) => {
    if (i < 0 || i >= journey.length) return
    setSel(i)
    play('select')
    unlock('map')
  }

  // Flèches du clavier pour voyager d'un lieu à l'autre
  const onKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      const next = sel + (e.key === 'ArrowRight' ? 1 : -1)
      if (next >= 0 && next < journey.length) {
        go(next)
        nodes.current[next]?.focus()
      }
    }
  }

  return (
    <section id="carte" className="forest-floor relative isolate overflow-x-clip px-4 py-24 sm:px-6">
      <SectionFoliage section="carte" />
      <div className="mx-auto max-w-6xl">
        <ChapterTitle
          chapter="Chapitre IV"
          title="Carte du monde"
          intro="Les étapes de mon parcours, de la formation à aujourd’hui. Clique sur un lieu pour y voyager."
        />

        <Card3D className="role-parchment map-parchment relative mx-auto max-w-5xl">
          {/* La carte (défile sur petit écran) */}
          <div ref={track} className="slim-scroll overflow-x-auto rounded-[1.1rem]">
            <div role="group" aria-label="Carte du parcours" className="map-paper relative aspect-[2/1] min-w-[640px] lg:aspect-[5/2]">
              {/* Décor : illustration 2D générée (prairie, lac et rivière, collines dorées) */}
              <img
                src="./ui/map-bg.jpg"
                alt=""
                aria-hidden="true"
                draggable={false}
                loading="lazy"
                className="absolute inset-0 h-full w-full rounded-[1rem] object-cover"
              />
              {/* plis du papier, à peine visibles */}
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full">
                {[25, 50, 75].map((x) => (
                  <line key={x} x1={x} y1="0" x2={x} y2={H} stroke="rgba(64,45,10,0.12)" strokeWidth="0.3" />
                ))}
                <line x1="0" y1={H / 2} x2={W} y2={H / 2} stroke="rgba(64,45,10,0.08)" strokeWidth="0.3" />
              </svg>

              {/* Rose des vents */}
              <svg viewBox="0 0 40 40" aria-hidden="true" className="map-compass absolute bottom-[5%] right-[2.5%] h-[16%] w-auto">
                <circle cx="20" cy="20" r="17" fill="rgba(220,214,165,0.7)" stroke="var(--ink)" strokeWidth="1.5" />
                <path d="M20 4 L23 20 L20 36 L17 20Z" fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.2" strokeLinejoin="round" />
                <path
                  d="M4 20 L20 17 L36 20 L20 23Z"
                  fill="var(--parchment)"
                  stroke="var(--ink)"
                  strokeWidth="1.2"
                  strokeLinejoin="round"
                />
                <text x="20" y="3.5" textAnchor="middle" fontSize="6" fontWeight="800" fill="var(--ink)">
                  N
                </text>
              </svg>

              {/* Chemins en pointillés entre les étapes : dorés jusqu'au lieu actuel */}
              <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true" className="absolute inset-0 h-full w-full">
                {journey.slice(1).map((j, i) => {
                  const done = i < sel
                  return (
                    <g key={i}>
                      <path
                        d={segment(journey[i].map, j.map)}
                        fill="none"
                        stroke="var(--ink)"
                        strokeOpacity="0.35"
                        strokeWidth="5"
                        strokeLinecap="round"
                        vectorEffect="non-scaling-stroke"
                      />
                      <path
                        d={segment(journey[i].map, j.map)}
                        fill="none"
                        stroke={done ? 'var(--gold)' : '#fffbe6'}
                        strokeWidth="3.5"
                        strokeLinecap="round"
                        strokeDasharray="9 9"
                        vectorEffect="non-scaling-stroke"
                        className={done && !reduce ? 'map-path-flow' : undefined}
                      />
                    </g>
                  )
                })}
              </svg>

              {/* Étapes */}
              {journey.map((j, i) => {
                const on = i === sel
                const visited = i <= sel
                return (
                  <div key={j.title} className="absolute z-10 -translate-x-1/2 -translate-y-1/2" style={pct(j.map)}>
                    {/* étoiles */}
                    <div
                      className={`absolute -top-6 left-1/2 flex -translate-x-1/2 gap-0.5 transition-opacity ${visited ? 'opacity-100' : 'opacity-0'}`}
                    >
                      {Array.from({ length: KIND_STARS[j.kind] }, (_, n) => (
                        <Star key={n} className="h-4 w-4" />
                      ))}
                    </div>

                    <motion.button
                      ref={(el) => {
                        nodes.current[i] = el
                      }}
                      type="button"
                      onClick={() => go(i)}
                      onKeyDown={onKey}
                      onMouseEnter={() => {
                        setHover(i)
                        play('hover')
                      }}
                      onMouseLeave={() => setHover(null)}
                      onFocus={() => setHover(i)}
                      onBlur={() => setHover(null)}
                      aria-pressed={on}
                      aria-label={`${j.year} : ${j.title}`}
                      tabIndex={on ? 0 : -1}
                      className={`map-node ${visited ? 'is-visited' : 'is-locked'} ${on ? 'is-current' : ''}`}
                      whileHover={reduce ? undefined : { y: -4, scale: 1.06 }}
                      whileTap={reduce ? undefined : { scale: 0.94 }}
                      animate={on && !reduce ? { y: [0, -5, 0] } : { y: 0 }}
                      transition={on ? { duration: 1.8, repeat: Infinity, ease: 'easeInOut' } : { duration: 0.2 }}
                    >
                      <span className="map-sticker">
                        <img
                          src={j.icon}
                          alt=""
                          draggable={false}
                          loading="lazy"
                          decoding="async"
                          className="h-[78%] w-[78%] object-contain"
                        />
                      </span>
                      <span className="map-pedestal" aria-hidden="true" />
                    </motion.button>

                    {/* année */}
                    <span className={`map-year ${on ? 'is-current' : ''}`}>{j.year}</span>

                    {/* étiquette au survol */}
                    <AnimatePresence>
                      {hover === i && (
                        <motion.span
                          role="tooltip"
                          className="map-tip"
                          initial={{ opacity: 0, y: 6, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.15 }}
                        >
                          {j.title}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}

              {/* Le voyageur se déplace jusqu'au lieu choisi */}
              <motion.div
                aria-hidden="true"
                className="pointer-events-none absolute z-20 -translate-x-1/2"
                initial={false}
                animate={{ left: `calc(${pct(stop.map).left} + 3rem)`, top: `calc(${pct(stop.map).top} - 4rem)` }}
                transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 70, damping: 14 }}
              >
                <motion.img
                  src="./icons/cavalier.png"
                  alt=""
                  draggable={false}
                  className="h-12 w-12 object-contain drop-shadow-[0_4px_0_rgba(5,33,27,0.45)]"
                  animate={reduce ? undefined : { rotate: [-6, 6, -6] }}
                  transition={{ duration: 1.2, repeat: Infinity, ease: 'easeInOut' }}
                />
              </motion.div>
            </div>
          </div>

          {/* Fiche du lieu + navigation */}
          <div className="mt-3 grid items-center gap-4 md:grid-cols-[auto_1fr_auto]">
            <button
              type="button"
              onClick={() => go(sel - 1)}
              disabled={sel === 0}
              className="btn btn-light btn-secondary order-2 mx-3 md:order-1"
            >
              ‹ Lieu précédent
            </button>
            <div aria-live="polite" className="order-1 md:order-2">
              <AnimatePresence mode="wait">
                <motion.div
                  key={stop.title}
                  className="flex items-center gap-4 rounded-lg border-2 border-dashed border-ink/30 px-4 py-3 text-ink sm:px-5"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.22 }}
                >
                  <img src={stop.icon} alt="" draggable={false} className="hidden h-14 w-14 shrink-0 object-contain sm:block" />
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-extrabold uppercase ${KIND_COLOR[stop.kind]}`}
                      >
                        {stop.kind}
                      </span>
                      <span className="text-sm font-bold text-leaf">
                        {stop.place} · {stop.year === 'Auj.' ? 'Aujourd’hui' : stop.year}
                      </span>
                    </div>
                    <h3 className="mt-1.5 font-display text-2xl leading-tight">{stop.title}</h3>
                    <p className="mt-1 text-inksoft">{stop.details}</p>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
            <button type="button" onClick={() => go(sel + 1)} disabled={sel === journey.length - 1} className="btn btn-light order-3 mx-3">
              Lieu suivant ›
            </button>
          </div>
        </Card3D>
      </div>
    </section>
  )
}
