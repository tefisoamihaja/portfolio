import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import ChapterTitle from '../components/ChapterTitle'
import Card3D from '../components/Card3D'
import SectionFoliage from '../components/Foliage'
import TiltCard from '../components/TiltCard'
import { otherProjects, profile, projects } from '../data/content'
import { useGame } from '../game/GameContext'
import type { Project, ProjectCategory } from '../types'

type Filter = 'all' | 'main' | 'side'
const FILTERS: { id: Filter; label: string }[] = [
  { id: 'all', label: 'Toutes' },
  { id: 'main', label: 'Principales · React' },
  { id: 'side', label: 'Secondaires · HTML/CSS/JS' },
]

/** Sites finis (e-commerce, vitrine, landing page) d'abord, puis applications, puis mini-projets */
const CATEGORY_ORDER: Record<ProjectCategory, number> = { site: 0, app: 1, mini: 2 }
const QUESTS = [
  ...projects.map((p) => ({ ...p, main: true })),
  ...otherProjects.map((p) => ({ ...p, main: false })),
]
  .sort((a, b) => CATEGORY_ORDER[a.category] - CATEGORY_ORDER[b.category]) // tri stable : l'ordre des listes est gardé dans chaque catégorie
  .filter((q) => q.image) // chaque carte affichée a une capture
  .slice(0, 6) // les autres projets sont sur GitHub (bouton « Voir plus »)

function QuestLinks({ p }: { p: Project }) {
  const { unlock, play } = useGame()
  const launch = () => {
    play('select')
    unlock('quest-launch')
  }
  return (
    <div className="flex flex-wrap gap-x-5 gap-y-3 px-1">
      <a
        href={p.url}
        target="_blank"
        rel="noopener noreferrer"
        onClick={launch}
        className="btn btn-light btn-primary btn-sm min-h-11"
      >
        Lancer la quête<span className="sr-only"> {p.title} (site en ligne, nouvel onglet)</span>
      </a>
      <a
        href={p.repo}
        target="_blank"
        rel="noopener noreferrer"
        onClick={launch}
        className="btn btn-light btn-secondary btn-sm min-h-11"
      >
        Grimoire<span className="sr-only"> : code source de {p.title} sur GitHub (nouvel onglet)</span>
      </a>
    </div>
  )
}

export default function Quests() {
  const [filter, setFilter] = useState<Filter>('all')
  const { play } = useGame()
  const list = QUESTS.filter((q) => filter === 'all' || (filter === 'main') === q.main)

  return (
    <section id="quetes" className="forest-floor relative isolate overflow-x-clip px-4 py-24 sm:px-6">
      <SectionFoliage section="quetes" />
      <div className="mx-auto max-w-6xl">
        <ChapterTitle
          chapter="Chapitre II"
          title="Journal de quêtes"
          intro="Mes quêtes les plus marquantes. Chacune est jouable en ligne et son grimoire (le code) est ouvert à tous sur GitHub."
        />

        <div role="group" aria-label="Filtrer les quêtes" className="mb-10 flex flex-wrap justify-center gap-x-7 gap-y-4">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => {
                play('select')
                setFilter(f.id)
              }}
              className="btn btn-secondary"
            >
              {f.label}
            </button>
          ))}
        </div>

        <motion.ul layout className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence>
            {list.map((q, i) => (
              <motion.li
                key={q.repo}
                className="min-w-0"
                layout
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ type: 'spring', stiffness: 200, damping: 20, delay: Math.min(i, 6) * 0.04 }}
              >
                <Card3D className="h-full" delay={(i % 3) * 0.12}>
                <TiltCard className="quest-card flex h-full flex-col">
                  {/* Illustration : la capture du projet */}
                  <div className="quest-card-art relative aspect-[16/11] overflow-hidden">
                    {q.image && (
                      <img src={q.image} alt={`Capture d’écran de ${q.title}`} loading="lazy" decoding="async" className="h-full w-full object-cover object-top" />
                    )}
                    {/* Médaillon du numéro de quête */}
                    <span className="quest-medal absolute left-3 top-3" aria-hidden="true">
                      <span className="quest-medal-inner font-display text-2xl">{QUESTS.indexOf(q) + 1}</span>
                    </span>

                  </div>

                  {/* Nom de la quête sur un parchemin roulé (image ChatGPT), à cheval sur l'illustration */}
                  <div className="quest-scroll relative z-10 -mx-2 -mt-8">
                    <h3 className="font-display text-[1.55rem] leading-none text-ink">{q.title}</h3>
                  </div>

                  {/* Encart de texte, comme le cadre de règles d'une carte de jeu */}
                  <div className="quest-card-text relative -mt-4 flex flex-1 flex-col gap-3 px-4 pb-4 pt-7">
                    {/* barre de type, façon « Dreamborn • Super • Hero » */}
                    <p className="quest-type">
                      <span aria-hidden="true">◆</span> {q.kind} <span aria-hidden="true">◆</span>
                    </p>
                    <p className="text-[15px] leading-relaxed text-ink">{q.description}</p>

                    <div className="quest-divider" aria-hidden="true" />

                    <div>
                      <p className="sr-only">Compétences gagnées :</p>
                      <ul className="flex flex-wrap gap-1.5">
                        {q.tags.map((t) => (
                          <li key={t} className="quest-tag">
                            {t}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-auto pt-3">
                      <QuestLinks p={q} />
                    </div>
                  </div>
                </TiltCard>
                </Card3D>
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>

        {/* Les autres projets sont sur GitHub */}
        <div className="mt-14 flex justify-center">
          <a
            href={`${profile.github}?tab=repositories`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => play('select')}
            className="btn btn-lg"
          >
            Voir plus<span className="sr-only"> de projets sur GitHub (nouvel onglet)</span>
          </a>
        </div>
      </div>
    </section>
  )
}
