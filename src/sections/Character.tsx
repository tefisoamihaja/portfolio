import { motion, useReducedMotion } from 'framer-motion'
import type { ReactNode } from 'react'
import ChapterTitle from '../components/ChapterTitle'
import Card3D from '../components/Card3D'
import SectionFoliage from '../components/Foliage'
import LivingAvatar from '../components/LivingAvatar'
import TiltCard from '../components/TiltCard'
import { attributes, profile } from '../data/content'

/** Bandeau de titre sombre aux bouts taillés en pointe */
function Banner({ children }: { children: ReactNode }) {
  return (
    <h3 className="role-banner relative mb-3 mt-6 first:mt-0">
      <span className="relative z-10 font-display text-xl tracking-wide text-parchment">{children}</span>
    </h3>
  )
}

/** Petite feuille décorative qui flotte dans la scène */
function Leaf({ className, delay = 0 }: { className: string; delay?: number }) {
  const reduce = useReducedMotion()
  return (
    <motion.svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`pointer-events-none absolute ${className}`}
      animate={reduce ? undefined : { y: [0, -10, 0], rotate: [0, 12, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay }}
    >
      <path d="M4 20C4 10 10 4 20 4c0 10-6 16-16 16z" fill="var(--moss)" stroke="var(--ink)" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M4 20 15 9" stroke="var(--ink)" strokeWidth="1.4" strokeLinecap="round" />
    </motion.svg>
  )
}

export default function Character() {
  const reduce = useReducedMotion()

  return (
    <section id="personnage" className="forest-floor relative isolate overflow-hidden px-4 pb-24 pt-24 sm:px-6">
      <SectionFoliage section="personnage" />
      <div className="mx-auto max-w-6xl">
        <ChapterTitle chapter="Chapitre I" title="Fiche du personnage" />

        <motion.div
          className="mx-auto mt-16 max-w-5xl"
          initial={reduce ? false : { opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '0px 0px -8% 0px' }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
        >
        {/* Fiche sur un parchemin dessiné (image ChatGPT), ombré dessous, avec la même inclinaison au survol */}
        <TiltCard className="role-parchment relative" max={3}>
          <Leaf className="left-[3%] top-[6%] z-30 h-7 w-7" />
          <Leaf className="-bottom-2 right-[2%] z-30 h-6 w-6 -rotate-45" delay={2.1} />

          <div className="grid gap-6 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-8">
            {/* Personnage : un portrait encadré posé sur le parchemin */}
            <div className="role-portrait relative h-[340px] overflow-hidden sm:h-[400px] md:h-auto md:min-h-[440px]">
              <motion.div
                className="role-avatar absolute bottom-0 left-1/2 z-10 aspect-square h-[105%] -translate-x-1/2 drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]"
                initial={reduce ? false : { opacity: 0, x: -40 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
              >
                <LivingAvatar alt={`Portrait de ${profile.name} en aventurier`} className="h-full w-full" />
              </motion.div>

              {/* Cartouche du nom, même style que les boutons (version dorée) */}
              <div className="absolute bottom-5 left-1/2 z-20 -translate-x-1/2">
                <p className="btn is-active btn-static flex-col gap-0 px-9 py-2">
                  <span className="font-display text-3xl leading-none sm:text-4xl">{profile.name}</span>
                  <span className="mt-0.5 whitespace-nowrap font-display text-sm">Le React Crafter</span>
                </p>
              </div>
            </div>

            {/* Informations écrites directement sur le parchemin (au-dessus du portrait pour la note du diplôme) */}
            <div className="relative z-30 text-ink">
              <Card3D className="relative pt-44 sm:pr-40 sm:pt-0 md:pl-14 md:pr-0 md:pt-2">
                {/* Note épinglée : le diplôme (déborde sur le portrait sur grand écran) */}
                <motion.div
                  className="role-note absolute left-1/2 top-0 z-20 w-32 -translate-x-1/2 sm:left-auto sm:right-0 sm:w-36 sm:translate-x-0 md:-left-32 md:-top-6 md:right-auto"
                  initial={reduce ? false : { opacity: 0, y: -20, rotate: -12 }}
                  whileInView={{ opacity: 1, y: 0, rotate: -5 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.5 }}
                >
                  <svg viewBox="0 0 24 40" aria-hidden="true" className="absolute -top-4 right-5 h-9 w-5">
                    <path
                      d="M8 30V9a4 4 0 0 1 8 0v22a6 6 0 0 1-12 0V12"
                      fill="none"
                      stroke="var(--ink)"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                    />
                  </svg>
                  <p className="text-center font-display text-[11px] uppercase tracking-[0.18em] text-inksoft">Diplôme</p>
                  <img src="./icons/bac.png" alt="" draggable={false} className="mx-auto my-1 h-14 w-14 object-contain" />
                  <p className="border-t-2 border-ink/30 pt-1 text-center font-display text-base leading-tight">Master II</p>
                  <p className="text-center text-xs font-extrabold text-leaf">Niv. Bac+5</p>
                </motion.div>

                <Banner>Histoire</Banner>
                <p className="leading-relaxed text-inksoft">
                  Diplômé d’un Master II en informatique, j’ai découvert le web en stage en créant des sites sur
                  mesure. Depuis, je monte en niveau projet après projet : intégrations de maquettes,
                  mini-jeux en JavaScript, puis applications React déployées en ligne. Ma quête : livrer des
                  interfaces claires, responsives et agréables à utiliser.
                </p>

                <Banner>Attributs</Banner>
                <dl className="grid gap-x-5 gap-y-2 sm:grid-cols-[auto_1fr]">
                  {attributes.map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="font-display text-base tracking-wide text-leaf">{k}</dt>
                      <dd className="border-b-2 border-dashed border-ink/20 pb-1.5 text-sm font-bold">{v}</dd>
                    </div>
                  ))}
                </dl>
              </Card3D>
            </div>
          </div>
        </TiltCard>
        </motion.div>
      </div>
    </section>
  )
}
