import { useRef, type ReactNode } from 'react'
import { motion, useInView, useReducedMotion } from 'framer-motion'

/**
 * Apparition d'une carte avec rotation 3D : la carte bascule depuis l'arrière
 * (rotation X) en pivotant légèrement (rotation Y) et en remontant.
 * Jouée une seule fois, quand la carte arrive à l'écran.
 * La visibilité est mesurée sur le conteneur extérieur, jamais transformé : la rotation de départ
 * projette les cartes hautes (mobile) bien plus bas que leur place réelle, et elles resteraient invisibles.
 */
export default function Card3D({ children, className = '', delay = 0 }: { children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion()
  const box = useRef<HTMLDivElement>(null)
  const inView = useInView(box, { once: true, margin: '0px 0px -8% 0px' })
  if (reduce) return <div className={className}>{children}</div>

  return (
    <div ref={box} className="h-full">
      <motion.div
        className={className}
        initial={{ opacity: 0, rotateX: 35, rotateY: -12, y: 50 }}
        animate={inView ? { opacity: 1, rotateX: 0, rotateY: 0, y: 0 } : undefined}
        transition={{ duration: 0.9, delay, ease: [0.22, 1, 0.36, 1] }}
        style={{ transformPerspective: 1000, transformOrigin: '50% 100%' }}
      >
        {children}
      </motion.div>
    </div>
  )
}
