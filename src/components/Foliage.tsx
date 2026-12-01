import type { CSSProperties, ReactNode } from 'react'
import { motion, useReducedMotion, type Variants } from 'framer-motion'

/*
 * Végétation décorative des sections, dans la DA du site :
 * aplats verts (citron / mousse / vert foncé / bleu-vert), feuilles en deux tons
 * avec nervures claires, trait encre FIN (1 à 1,5 px).
 * Formes inspirées de références : liane bouclée à petites feuilles pointues,
 * branche de vigne à feuilles dentelées et vrilles.
 *
 * Animation : à chaque fois que la section entre à l'écran (aller ou retour),
 * les lianes se déroulent et les branches sortent du bord.
 * Elles se replient quand la section quitte l'écran.
 */

const INK = 'var(--ink)'
const C = {
  lime: '#a6c83f',
  moss: '#7faf39',
  dark: '#557f2c',
  teal: '#5a9466',
  tealDark: '#3f7250',
  vein: '#dcec9a',
  stem: '#8cb83a',
  wood: '#8c7c3c',
  woodLight: '#b0a256',
}
/** Trait encre fin */
const OUT = { stroke: INK, strokeWidth: 1.3, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const }
/** Nervure claire */
const VEIN = { stroke: C.vein, strokeWidth: 1.2, strokeLinecap: 'round' as const, fill: 'none' }

const grow = (delay: number): Variants => ({
  hidden: { scale: 0, opacity: 0 },
  show: { scale: 1, opacity: 1, transition: { type: 'spring', stiffness: 170, damping: 15, delay } },
})
const draw = (delay: number, duration = 1.2): Variants => ({
  hidden: { pathLength: 0 },
  show: { pathLength: 1, transition: { duration, ease: 'easeOut', delay } },
})
/** Origine de la transformation à la base de la forme */
const base = (ox = '50%', oy = '100%') => ({ transformBox: 'fill-box' as const, transformOrigin: `${ox} ${oy}` })

/** Place une forme (dessinée pointe vers le haut, base en 0,0) et la fait pousser depuis sa base */
function Grow({ x, y, r, s = 1, delay, children }: { x: number; y: number; r: number; s?: number; delay: number; children: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <motion.g variants={grow(delay)} style={base('50%', '100%')}>
        {children}
      </motion.g>
    </g>
  )
}

/* ───────── feuilles (pointe vers le haut, base en 0,0) ───────── */

/** Petite feuille pointue sur pétiole (liane, réf. 1) */
function PointLeaf({ tone = 0 }: { tone?: number }) {
  const [a, b] = tone % 2 ? [C.lime, C.moss] : [C.moss, C.dark]
  return (
    <>
      <path d="M0 0L0 -5" fill="none" {...OUT} />
      <path d="M0 -5C-8 -10 -9 -22 0 -32 9 -22 8 -10 0 -5Z" fill={a} />
      <path d="M0 -5C-8 -10 -9 -22 0 -32Z" fill={b} />
      <path d="M0 -5C-8 -10 -9 -22 0 -32 9 -22 8 -10 0 -5Z" fill="none" {...OUT} />
      <path d="M0 -7L0 -27" {...VEIN} />
    </>
  )
}

/** Feuille de vigne à trois lobes dentelés (réf. 3) */
const GRAPE_LEFT =
  'M0 0L-10 -2L-17 -3L-24 -8L-19 -10L-22 -14L-17 -14L-24 -20L-30 -26L-23 -26L-20 -30L-15 -27L-10 -24L-13 -30L-11 -35L-7 -37L-6 -42L0 -47'
const GRAPE_RIGHT = 'L6 -42L7 -37L11 -35L13 -30L10 -24L15 -27L20 -30L23 -26L30 -26L24 -20L17 -14L22 -14L19 -10L24 -8L17 -3L10 -2Z'
const GRAPE = GRAPE_LEFT + GRAPE_RIGHT
function GrapeLeaf({ tone = 0 }: { tone?: number }) {
  return (
    <>
      <path d="M0 0L0 -6" fill="none" {...OUT} />
      <g transform="translate(0 -4)">
        <path d={GRAPE} fill={tone % 2 ? C.lime : C.moss} />
        {/* moitié gauche plus foncée, comme les feuilles en deux tons */}
        <path d={`${GRAPE_LEFT}L0 0Z`} fill={tone % 2 ? C.moss : C.dark} />
        <path d={GRAPE} fill="none" {...OUT} />
        <path d="M0 -3L0 -42M0 -5L-25 -24M0 -5L25 -24M0 -5L-20 -9M0 -5L20 -9M0 -22l-6 -7M0 -22l6 -7" {...VEIN} />
      </g>
    </>
  )
}

/** Vrille enroulée (petite spirale) au bout d'une tige */
const curl = (x: number, y: number, dir: 1 | -1, s = 1) =>
  `M${x} ${y}c${4 * dir * s} ${-3 * s} ${9 * dir * s} ${-1 * s} ${9 * dir * s} ${4 * s}s${-5 * dir * s} ${7 * s} ${-8 * dir * s} ${3 * s} ${1 * dir * s} ${-5 * s} ${3 * dir * s} ${-4 * s}`

/** Tige verte au trait fin : contour encre + aplat vert, se dessine progressivement */
function Stem({ d, width = 3, delay, duration = 1.2, color = C.stem }: { d: string; width?: number; delay: number; duration?: number; color?: string }) {
  return (
    <>
      <motion.path d={d} fill="none" stroke={INK} strokeWidth={width + 2} strokeLinecap="round" strokeLinejoin="round" variants={draw(delay, duration)} />
      <motion.path d={d} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round" variants={draw(delay, duration)} />
    </>
  )
}

/* ───────── éléments composés ───────── */

/**
 * Liane bouclée (réf. 1), avec rameaux et vrilles.
 * Elle sort du bord de la page (gauche, ou droite avec side="right"), fait une courbe
 * vers l'intérieur puis pend : son départ n'est jamais coupé par le haut de la section.
 */
export function Vine({
  length = 360,
  delay = 0,
  side = 'left',
  seed = 1,
  className = '',
}: {
  length?: number
  delay?: number
  side?: 'left' | 'right'
  /** chaque graine donne une liane différente (forme, inclinaison, feuilles) */
  seed?: number
  className?: string
}) {
  const r = (n: number) => rand(seed * 31.7 + n)
  // forme propre à cette liane
  const reach = 45 + r(1) * 55 // distance du bord avant de pendre
  const lift = 8 + r(2) * 34 // hauteur de l'arc de départ
  const amp = 7 + r(3) * 16 // amplitude des ondulations
  const per = 30 + r(4) * 34 // longueur d'onde
  const phase = r(5) * Math.PI * 2
  const lean = (r(6) - 0.5) * 90 // la liane penche vers la gauche ou la droite en descendant
  const cx = reach
  const xAt = (y: number) => cx + amp * (Math.sin(y / per + phase) - Math.sin(phase)) + lean * (y / length) ** 1.4
  const pts: string[] = []
  for (let y = 0; y <= length; y += 6) pts.push(`${xAt(y).toFixed(1)} ${y}`)
  // départ : depuis le bord (x < 0), arc plus ou moins haut puis retombe dans la partie pendante
  const top = -lift - 10
  const main = `M-12 ${(top * 0.45).toFixed(1)}C${(reach * 0.25).toFixed(1)} ${top.toFixed(1)} ${(reach * 0.7).toFixed(1)} ${(top - 4).toFixed(1)} ${cx.toFixed(1)} -10C${(cx + 2).toFixed(1)} -6 ${cx.toFixed(1)} -3 ${xAt(0).toFixed(1)} 0 L${pts.join(' L')}`
  const entryLeaves = [0.2, 0.48, 0.75].map((t, i) => ({
    x: reach * t,
    y: top * (0.55 + 0.4 * Math.sin(Math.PI * t)) + 2,
    r: (r(10 + i) > 0.5 ? 1 : -1) * (30 + r(13 + i) * 50),
    s: 0.8 + r(16 + i) * 0.35,
  }))

  // rameaux latéraux qui finissent en vrille, espacés irrégulièrement, côté au hasard
  const twigs: { d: string; curl: string; leaves: { x: number; y: number; r: number }[]; i: number }[] = []
  for (let y = 40 + r(20) * 40, i = 0; y < length - 30; y += 55 + r(21 + i) * 55, i++) {
    const x = xAt(y)
    const dir: 1 | -1 = r(30 + i) > 0.5 ? 1 : -1
    const reachT = 28 + r(40 + i) * 26
    const drop = 20 + r(50 + i) * 26
    const ex = x + dir * reachT
    const ey = y + drop
    twigs.push({
      d: `M${x.toFixed(1)} ${y.toFixed(1)}C${(x + dir * 8).toFixed(1)} ${(y + 3).toFixed(1)} ${(x + dir * reachT * 0.7).toFixed(1)} ${(y + drop * 0.3).toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
      curl: curl(ex, ey, r(60 + i) > 0.5 ? dir : (-dir as 1 | -1), 0.8 + r(70 + i) * 0.5),
      leaves: [
        { x: x + dir * reachT * 0.4, y: y + drop * 0.25, r: dir * (50 + r(80 + i) * 40) },
        { x: x + dir * reachT * 0.8, y: y + drop * 0.7, r: dir * (110 + r(90 + i) * 50) },
      ],
      i,
    })
  }
  // feuilles le long de la tige principale : espacement, côté, angle et taille variables
  const leaves: { x: number; y: number; r: number; s: number; i: number }[] = []
  for (let y = 16 + r(100) * 12, i = 0; y < length; y += 24 + r(101 + i) * 22, i++) {
    const s = r(200 + i) > 0.5 ? 1 : -1
    leaves.push({ x: xAt(y), y, r: s * (95 + r(300 + i) * 70), s: 0.8 + r(400 + i) * 0.5, i })
  }

  return (
    <svg
      viewBox={`0 ${top - 34} 200 ${length - top + 80}`}
      className={className}
      aria-hidden="true"
      overflow="visible"
      style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}
    >
      <Stem d={main} width={3} delay={delay} duration={1.6} />
      {entryLeaves.map((l, i) => (
        <Grow key={`en${i}`} x={l.x} y={l.y} r={l.r} s={l.s} delay={delay + 0.15 + i * 0.08}>
          <PointLeaf tone={i} />
        </Grow>
      ))}
      {twigs.map((t) => (
        <g key={t.i}>
          <Stem d={t.d} width={2} delay={delay + 0.3 + t.i * 0.15} duration={0.6} />
          <motion.path d={t.curl} fill="none" stroke={C.stem} strokeWidth={1.8} strokeLinecap="round" variants={draw(delay + 0.8 + t.i * 0.15, 0.5)} />
          <motion.path d={t.curl} fill="none" {...OUT} strokeWidth={0.8} variants={draw(delay + 0.8 + t.i * 0.15, 0.5)} />
          {t.leaves.map((l, j) => (
            <Grow key={j} x={l.x} y={l.y} r={l.r} s={0.9} delay={delay + 0.6 + t.i * 0.15 + j * 0.1}>
              <PointLeaf tone={t.i + j} />
            </Grow>
          ))}
        </g>
      ))}
      {leaves.map((l) => (
        <Grow key={l.i} x={l.x} y={l.y} r={l.r} s={l.s} delay={delay + 0.2 + (l.i * 1.2) / leaves.length}>
          <PointLeaf tone={l.i} />
        </Grow>
      ))}
      {/* bout de liane enroulé */}
      <motion.path d={curl(xAt(length), length, r(500) > 0.5 ? 1 : -1, 1 + r(501) * 0.5)} fill="none" stroke={C.stem} strokeWidth={2.4} strokeLinecap="round" variants={draw(delay + 1.4, 0.4)} />
    </svg>
  )
}

/** Branche de vigne qui sort d'un bord latéral (réf. 3), feuilles dentelées et vrilles */
export function Branch({ side = 'left', delay = 0, className = '' }: { side?: 'left' | 'right'; delay?: number; className?: string }) {
  const d = 'M-6 74C50 66 110 84 170 66S260 40 320 50'
  const leaves = [
    { x: 54, y: 72, r: -165, s: 1.15 },
    { x: 104, y: 78, r: -20, s: 1.25 },
    { x: 160, y: 70, r: 160, s: 1.05 },
    { x: 214, y: 54, r: -25, s: 1.15 },
    { x: 268, y: 46, r: 170, s: 0.95 },
  ]
  const curls = [
    { x: 82, y: 76, dir: -1 as const },
    { x: 190, y: 62, dir: 1 as const },
    { x: 320, y: 50, dir: 1 as const },
  ]
  return (
    <svg viewBox="0 0 340 130" className={className} aria-hidden="true" overflow="visible" style={side === 'right' ? { transform: 'scaleX(-1)' } : undefined}>
      <Stem d={d} width={5} delay={delay} duration={1} color={C.wood} />
      <motion.path d={d} fill="none" stroke={C.woodLight} strokeWidth={1.4} strokeLinecap="round" strokeDasharray="14 26" variants={draw(delay + 0.1, 1)} />
      {curls.map((c, i) => (
        <motion.path
          key={i}
          d={`M${c.x} ${c.y}c${4 * c.dir} -8 ${8 * c.dir} -14 ${14 * c.dir} -18` + curl(c.x + 14 * c.dir, c.y - 18, c.dir, 0.9).replace(/^M[^c]+/, '')}
          fill="none"
          stroke={C.stem}
          strokeWidth={1.8}
          strokeLinecap="round"
          variants={draw(delay + 0.6 + i * 0.15, 0.6)}
        />
      ))}
      {leaves.map((l, i) => (
        <Grow key={i} x={l.x} y={l.y} r={l.r} s={l.s} delay={delay + 0.3 + i * 0.1}>
          <GrapeLeaf tone={i} />
        </Grow>
      ))}
    </svg>
  )
}

/* ───────── lumières scintillantes ───────── */

/** Pseudo-aléatoire fixe : chaque section a toujours les mêmes lumières */
const rand = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Lumières (lucioles) réparties un peu partout dans la section, derrière les cartes */
function Sparks({ seed, count = 22 }: { seed: number; count?: number }) {
  const sparks = Array.from({ length: count }, (_, i) => {
    const k = seed * 100 + i
    const far = rand(k * 1.7) < 0.35 // ~1/3 plus loin : plus petites et floues
    return {
      left: `${(2 + rand(k * 3.1) * 96).toFixed(1)}%`,
      top: `${(4 + rand(k * 5.3) * 92).toFixed(1)}%`,
      // petites lumières de tailles variées : 2 à 4 px au loin (floues), 3 à 6 px devant
      '--s': `${(far ? 2 + rand(k) * 2 : 3 + rand(k) * 3).toFixed(1)}px`,
      '--b': far ? '1px' : '0px',
      '--dx': `${Math.round(rand(k * 7.7) * 60 - 30)}px`,
      '--dy': `${Math.round(rand(k * 9.1) * 50 - 25)}px`,
      '--t': `${(7 + rand(k * 2.3) * 6).toFixed(1)}s`,
      '--tw': `${(2.4 + rand(k * 4.9) * 3).toFixed(1)}s`,
      '--d': `${(-rand(k * 6.1) * 10).toFixed(1)}s`,
      '--d2': `${(-rand(k * 8.3) * 5).toFixed(1)}s`,
    } as CSSProperties
  })
  return (
    <>
      {sparks.map((style, i) => (
        <span key={i} className="spark" style={style} />
      ))}
    </>
  )
}

/* ───────── décor complet d'une section ───────── */

type Piece =
  | { kind: 'vine'; className: string; side: 'left' | 'right'; length?: number; delay?: number }
  | { kind: 'branch'; className: string; side: 'left' | 'right'; delay?: number }

/* Placement par section : lianes et branches sortent toutes du bord gauche ou droit de la page.
   Les lianes sont descendues de quelques % pour que leur départ ne soit pas coupé par le haut de la section. */
const VINE = 'w-[110px] md:w-[200px]'
const BRANCH = 'w-[200px] sm:w-[280px] md:w-[420px]'
const PRESETS: Record<string, Piece[]> = {
  personnage: [
    { kind: 'vine', className: `${VINE} left-0 top-[3%]`, side: 'left', length: 420 },
    { kind: 'vine', className: `${VINE} left-0 top-[42%] hidden md:block`, side: 'left', length: 240, delay: 0.3 },
    { kind: 'vine', className: `${VINE} right-0 top-[5%]`, side: 'right', length: 300, delay: 0.15 },
  ],
  quetes: [
    { kind: 'branch', className: `${BRANCH} left-0 top-[16%]`, side: 'left' },
    { kind: 'vine', className: `${VINE} right-0 top-[3%]`, side: 'right', length: 380, delay: 0.1 },
    { kind: 'branch', className: `${BRANCH} right-0 top-[62%] hidden md:block`, side: 'right', delay: 0.3 },
  ],
  inventaire: [
    { kind: 'vine', className: `${VINE} right-0 top-[3%]`, side: 'right', length: 440 },
    { kind: 'vine', className: `${VINE} left-0 top-[6%] hidden md:block`, side: 'left', length: 260, delay: 0.25 },
    { kind: 'branch', className: `${BRANCH} right-0 top-[55%]`, side: 'right', delay: 0.3 },
  ],
  carte: [
    { kind: 'vine', className: `${VINE} left-0 top-[4%]`, side: 'left', length: 360 },
    { kind: 'branch', className: `${BRANCH} right-0 top-[12%]`, side: 'right', delay: 0.15 },
  ],
  recrutement: [
    { kind: 'vine', className: `${VINE} right-0 top-[3%]`, side: 'right', length: 320 },
    { kind: 'vine', className: `${VINE} left-0 top-[5%] hidden md:block`, side: 'left', length: 400, delay: 0.2 },
  ],
  taverne: [
    { kind: 'vine', className: `${VINE} left-0 top-[4%]`, side: 'left', length: 300 },
    { kind: 'vine', className: `${VINE} right-0 top-[3%]`, side: 'right', length: 360, delay: 0.15 },
    { kind: 'branch', className: `${BRANCH} left-0 top-[45%] hidden md:block`, side: 'left', delay: 0.25 },
  ],
}

/**
 * À placer en premier enfant d'une section `relative isolate`.
 * Les pièces sont en -z-10 : au-dessus du fond de la section, derrière les cartes.
 */
export default function SectionFoliage({ section }: { section: keyof typeof PRESETS }) {
  const pieces = PRESETS[section] ?? []
  const reduce = useReducedMotion()
  return (
    <motion.div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 -z-10"
      initial={reduce ? 'show' : 'hidden'}
      whileInView="show"
      // rejoué à chaque passage : la végétation repousse quand on revient sur la section
      viewport={{ once: false, amount: 0.12 }}
    >
      <Sparks seed={Object.keys(PRESETS).indexOf(section) + 1} />
      {pieces.map((p, i) => {
        const cls = `absolute ${p.className}`
        if (p.kind === 'vine')
          return <Vine key={i} length={p.length} delay={p.delay} side={p.side} seed={(Object.keys(PRESETS).indexOf(section) + 1) * 10 + i} className={cls} />
        return <Branch key={i} side={p.side} delay={p.delay} className={cls} />
      })}
    </motion.div>
  )
}
