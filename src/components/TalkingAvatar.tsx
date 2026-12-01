import { useEffect, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'

/**
 * Tefy en PNJ de la taverne : une expression par réplique (fondu enchaîné),
 * respiration et clignement des yeux.
 *
 * Les images font 440 × 688, sur fond détouré.
 * Les paupières du clignement sont dessinées par-dessus les yeux : leurs contours ont été
 * relevés sur chaque image. À refaire si une image change.
 */

const SIZE = { w: 440, h: 688 }

type Eye = { lid: string; lash: string; skin: string }
type Expression = { id: string; src: string; alt: string; eyes: [Eye, Eye] }

export const EXPRESSIONS: Expression[] = [
  {
    id: 'accueil',
    src: './ui/tavern-tefy-accueil.webp',
    alt: 'Tefy en aventurier, souriant, fait un signe de la main',
    eyes: [
      {
        lid: '227,171 240,168 255,170 265,176 269,187 256,190 242,189 232,184 228,177',
        lash: 'M231 182 Q249 191 268 187',
        skin: '#e58a46',
      },
      {
        lid: '292,191 300,183 312,180 325,181 335,186 331,195 318,201 304,201 295,197',
        lash: 'M296 195 Q314 202 333 191',
        skin: '#e58a48',
      },
    ],
  },
  {
    id: 'reflexion',
    src: './ui/tavern-tefy-reflexion.webp',
    alt: 'Tefy en aventurier, la main sous le menton, l’air confiant',
    eyes: [
      {
        lid: '200,171 215,170 230,174 241,181 245,191 231,193 217,190 207,184 201,177',
        lash: 'M205 183 Q224 193 244 190',
        skin: '#e48947',
      },
      {
        lid: '267,197 275,187 290,183 306,184 318,189 314,197 301,204 285,204 271,201',
        lash: 'M271 200 Q292 206 316 194',
        skin: '#d8783d',
      },
    ],
  },
  {
    id: 'joie',
    src: './ui/tavern-tefy-joie.webp',
    alt: 'Tefy en aventurier, grand sourire, pouce levé',
    eyes: [
      {
        lid: '181,170 195,167 207,169 215,175 217,186 205,189 194,188 186,182 182,175',
        lash: 'M185 181 Q200 190 216 186',
        skin: '#e38547',
      },
      {
        lid: '242,191 251,183 265,180 280,182 291,189 286,197 272,202 257,202 247,198',
        lash: 'M247 197 Q268 204 289 192',
        skin: '#de8143',
      },
    ],
  },
]

export default function TalkingAvatar({ expression, className = '' }: { expression: number; className?: string }) {
  const reduce = useReducedMotion()
  const current = EXPRESSIONS[Math.min(expression, EXPRESSIONS.length - 1)]

  // Clignement à intervalle irrégulier (et un double clignement de temps en temps)
  const [blink, setBlink] = useState(false)
  useEffect(() => {
    if (reduce) return
    const timers: number[] = []
    const once = (at: number) => {
      timers.push(window.setTimeout(() => setBlink(true), at))
      timers.push(window.setTimeout(() => setBlink(false), at + 120))
    }
    let loop: number
    const schedule = () => {
      loop = window.setTimeout(
        () => {
          once(0)
          if (Math.random() < 0.25) once(260)
          schedule()
        },
        2400 + Math.random() * 3200,
      )
    }
    schedule()
    return () => {
      window.clearTimeout(loop)
      timers.forEach((t) => window.clearTimeout(t))
    }
  }, [reduce])

  return (
    <div className={className}>
      {/* Respiration : le buste s'étire doucement depuis le bas */}
      <motion.div
        className="relative h-full w-full origin-bottom"
        animate={reduce ? undefined : { scaleY: [1, 1.016, 1], scaleX: [1, 1.005, 1] }}
        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
      >
        <div className="relative h-full w-full">
          {/* changement d'expression : simple fondu, sans rebond */}
          <AnimatePresence initial={false}>
            <motion.div
              key={current.id}
              className="absolute inset-0"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <img
                src={current.src}
                alt={current.alt}
                width={SIZE.w}
                height={SIZE.h}
                loading="lazy"
                decoding="async"
                draggable={false}
                className="h-full w-full select-none object-contain object-bottom"
              />
              <svg
                viewBox={`0 0 ${SIZE.w} ${SIZE.h}`}
                preserveAspectRatio="xMidYMax meet"
                aria-hidden="true"
                className={`pointer-events-none absolute inset-0 h-full w-full ${blink ? 'opacity-100' : 'opacity-0'}`}
              >
                {current.eyes.map((eye, i) => (
                  <g key={i}>
                    <polygon points={eye.lid} fill={eye.skin} stroke={eye.skin} strokeWidth="1.5" strokeLinejoin="round" />
                    <path d={eye.lash} fill="none" stroke="#1d1814" strokeWidth="3.2" strokeLinecap="round" />
                  </g>
                ))}
              </svg>
            </motion.div>
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  )
}
