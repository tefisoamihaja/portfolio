import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/**
 * Transition d'entrée commune à toutes les sections :
 * la section monte depuis le bas en apparaissant, avec un léger zoom.
 * Jouée une seule fois, quand la section arrive à l'écran.
 */
export default function Reveal({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  if (reduce) return <>{children}</>

  return (
    <motion.div
      initial={{ opacity: 0, y: 80, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      // Déclenché dès que la section entre de 10 % de la hauteur d'écran,
      // quelle que soit sa taille (les longues sections ne sont jamais visibles à 100 %)
      viewport={{ once: true, amount: 'some', margin: '0px 0px -10% 0px' }}
      transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
      style={{ transformOrigin: '50% 0%' }}
    >
      {children}
    </motion.div>
  )
}
