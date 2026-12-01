import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'framer-motion'

/** Titre de chapitre : petit sur-titre + bannière en relief */
export default function ChapterTitle({ chapter, title, intro }: { chapter: string; title: string; intro?: ReactNode }) {
  const reduce = useReducedMotion()
  return (
    <motion.header
      className="mb-12 text-center"
      initial={reduce ? false : { opacity: 0, y: 30, scale: 0.96 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '-80px' }}
      transition={{ type: 'spring', stiffness: 160, damping: 16 }}
    >
      <p className="font-display text-sm uppercase tracking-[0.2em] text-mosslight/80">{chapter}</p>
      <h2 className="title-3d mt-1 text-[clamp(2.4rem,7vw,4.5rem)] leading-none">{title}</h2>
      {intro && <p className="mx-auto mt-5 max-w-2xl text-lg text-parchment/75">{intro}</p>}
    </motion.header>
  )
}
