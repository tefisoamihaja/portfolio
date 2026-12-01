import { useEffect, useId, useRef, useState } from 'react'
import { motion, useInView, useMotionValue, useReducedMotion, useSpring } from 'framer-motion'

/**
 * Avatar « vivant » : le buste respire et les yeux suivent le curseur.
 * L'image est plate : un calque SVG posé exactement dessus (repère 640 × 640, comme l'image)
 * redessine le blanc de l'œil, l'iris et la pupille dans le contour de chaque œil.
 * Les coordonnées ont été relevées sur public/ui/avatar-tefy-cutout.webp : à refaire si l'image change.
 */

const SRC = './ui/avatar-tefy-cutout.webp'
const SIZE = 640

type Eye = { id: string; clip: string; lid: string; cx: number; cy: number }

// Relevé sur l'avatar au style BD (lineart noir, aplats) : yeux de face, iris brun foncé
const EYES: Eye[] = [
  {
    id: 'l',
    clip: '296,196 310,194 325,196 336,201 339,209 331,213 316,214 302,211 297,204',
    lid: '288,192 300,193.5 316,194.5 330,197.5 340,206',
    cx: 318,
    cy: 205,
  },
  {
    id: 'r',
    clip: '371,207 383,201 397,200 406,203 409,210 402,217 388,220 376,218 372,213',
    lid: '367,207 380,200.5 396,199 410,202',
    cx: 388,
    cy: 210,
  },
]

/** Rayon de l'iris et de la pupille (unités de l'image) */
const IRIS_R = 9
const PUPIL_R = 4.2

/** Milieu des deux yeux, pour calculer la direction du regard */
const LOOK_X = (EYES[0].cx + EYES[1].cx) / 2
const LOOK_Y = (EYES[0].cy + EYES[1].cy) / 2
/** Déplacement maximal de l'iris (unités de l'image) */
const MAX_X = 4.4
const MAX_Y = 2.4

const COLORS = {
  sclera: '#fee5c4',
  scleraShade: '#efcfa6',
  iris: '#4a2c1f',
  irisRing: '#2b1a10',
  pupil: '#1d1814',
  lash: '#1d1814',
  skin: '#d77f44',
}

export default function LivingAvatar({ alt, className = '' }: { alt: string; className?: string }) {
  const reduce = useReducedMotion()
  const uid = useId().replace(/:/g, '') // deux avatars dans la page : identifiants SVG uniques
  const box = useRef<HTMLDivElement>(null)
  const inView = useInView(box)

  // Regard : valeurs lissées par un ressort
  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const lookX = useSpring(rawX, { stiffness: 140, damping: 18, mass: 0.6 })
  const lookY = useSpring(rawY, { stiffness: 140, damping: 18, mass: 0.6 })

  useEffect(() => {
    if (!inView) return
    const onMove = (e: PointerEvent) => {
      const el = box.current
      if (!el) return
      const r = el.getBoundingClientRect()
      if (!r.width) return
      const ex = r.left + (LOOK_X / SIZE) * r.width
      const ey = r.top + (LOOK_Y / SIZE) * r.height
      const dx = e.clientX - ex
      const dy = e.clientY - ey
      const dist = Math.hypot(dx, dy) || 1
      // Plus le curseur est loin, plus le regard va au bout de sa course
      const k = Math.min(dist / 260, 1)
      rawX.set((dx / dist) * k * MAX_X)
      rawY.set((dy / dist) * k * MAX_Y)
    }
    const recenter = () => {
      rawX.set(0)
      rawY.set(0)
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    document.documentElement.addEventListener('pointerleave', recenter)
    return () => {
      window.removeEventListener('pointermove', onMove)
      document.documentElement.removeEventListener('pointerleave', recenter)
    }
  }, [inView, rawX, rawY])

  // Clignement des yeux à intervalle irrégulier
  const [blink, setBlink] = useState(false)
  useEffect(() => {
    if (reduce) return
    let t: number
    let close: number | undefined
    const loop = () => {
      t = window.setTimeout(() => {
        setBlink(true)
        close = window.setTimeout(() => setBlink(false), 140)
        loop()
      }, 2600 + Math.random() * 3200)
    }
    loop()
    return () => {
      window.clearTimeout(t)
      window.clearTimeout(close)
      setBlink(false)
    }
  }, [reduce])

  return (
    <div ref={box} className={className}>
      {/* Respiration : le buste s'étire doucement depuis le bas */}
      <motion.div
        className="relative h-full w-full origin-bottom"
        animate={reduce ? undefined : { scaleY: [1, 1.014, 1], scaleX: [1, 1.004, 1], y: [0, -1.5, 0] }}
        transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut' }}
      >
        <img src={SRC} alt={alt} width={SIZE} height={SIZE} draggable={false} decoding="async" className="h-full w-full select-none" />

        <svg viewBox={`0 0 ${SIZE} ${SIZE}`} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full">
          <defs>
            {EYES.map((eye) => (
              <clipPath key={eye.id} id={`eye-clip-${eye.id}-${uid}`}>
                <polygon points={eye.clip} />
              </clipPath>
            ))}
            <radialGradient id={`eye-sclera-${uid}`} cx="50%" cy="65%" r="65%">
              <stop offset="0%" stopColor={COLORS.sclera} />
              <stop offset="100%" stopColor={COLORS.scleraShade} />
            </radialGradient>
            <radialGradient id={`eye-iris-${uid}`} cx="45%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#6b4027" />
              <stop offset="70%" stopColor={COLORS.iris} />
              <stop offset="100%" stopColor={COLORS.irisRing} />
            </radialGradient>
          </defs>

          {EYES.map((eye) => (
            <g key={eye.id} clipPath={`url(#eye-clip-${eye.id}-${uid})`}>
              {/* blanc de l'œil (recouvre l'iris d'origine) */}
              <rect x={eye.cx - 30} y={eye.cy - 20} width="60" height="40" fill={`url(#eye-sclera-${uid})`} />
              {/* iris + pupille qui suivent le curseur */}
              <motion.g style={{ x: lookX, y: lookY }}>
                <circle cx={eye.cx} cy={eye.cy} r={IRIS_R} fill={`url(#eye-iris-${uid})`} />
                <circle cx={eye.cx} cy={eye.cy} r={PUPIL_R} fill={COLORS.pupil} />
                <circle cx={eye.cx - 2.6} cy={eye.cy - 2.8} r="1.6" fill="#fff8ec" opacity="0.9" />
              </motion.g>
              {/* ombre de la paupière supérieure, comme sur l'illustration */}
              <polyline points={eye.lid} fill="none" stroke={COLORS.lash} strokeWidth="6" strokeLinejoin="round" />
              {/* contour encre de l'œil, comme le trait BD de l'illustration */}
              <polygon points={eye.clip} fill="none" stroke={COLORS.lash} strokeWidth="2.4" strokeLinejoin="round" />
              {/* paupière qui se ferme pendant le clignement */}
              <motion.g
                initial={false}
                animate={{ scaleY: blink ? 1 : 0 }}
                transition={{ duration: 0.07 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'top' }}
              >
                <rect x={eye.cx - 30} y={eye.cy - 13} width="60" height="23" fill={COLORS.skin} />
                <rect x={eye.cx - 30} y={eye.cy + 8} width="60" height="3" fill={COLORS.lash} />
              </motion.g>
            </g>
          ))}
        </svg>
      </motion.div>
    </div>
  )
}
