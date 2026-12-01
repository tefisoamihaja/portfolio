import { useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import ChapterTitle from '../components/ChapterTitle'
import Card3D from '../components/Card3D'
import SectionFoliage from '../components/Foliage'
import { STAR_PATH } from '../components/starPath'
import { inventory } from '../data/content'
import { useGame } from '../game/GameContext'
import type { SkillType } from '../types'

/** Couleur du cadre de chaque type d'objet (comme la rareté dans un jeu) */
const TYPE_COLORS: Record<SkillType, string> = {
  Langage: '#ddc944',
  Bibliothèque: '#7faf39',
  Outil: '#5fb3c9',
  Pratique: '#fb6107',
}

/** Marque-pages : un onglet par catégorie */
const TABS = [
  { id: 'all', label: 'Tous', title: 'Tout le sac' },
  { id: 'Langage', label: 'Langages', title: 'Langages' },
  { id: 'Bibliothèque', label: 'Biblio.', title: 'Bibliothèques' },
  { id: 'Outil', label: 'Outils', title: 'Outils' },
  { id: 'Pratique', label: 'Pratiques', title: 'Pratiques' },
] as const
type TabId = (typeof TABS)[number]['id']

/** Nombre total d'emplacements du sac */
const CAPACITY = 20

export default function Inventory() {
  const reduce = useReducedMotion()
  const { play, unlock } = useGame()
  const [tab, setTab] = useState<TabId>('all')
  const tabs = useRef<(HTMLButtonElement | null)[]>([])
  const [selName, setSelName] = useState('React') // React sélectionné par défaut

  const items = inventory.filter((it) => tab === 'all' || it.type === tab)
  const item = inventory.find((it) => it.name === selName) ?? inventory[0]
  // la grille est complétée par des emplacements verrouillés : rangées de 3 sur petit écran, de 4 à partir de 480 px
  const slots3 = Math.max(Math.ceil((items.length + 1) / 3) * 3, 6)
  const slots4 = Math.max(Math.ceil((items.length + 1) / 4) * 4, 8)
  const current = TABS.find((t) => t.id === tab)!

  const pick = (name: string) => {
    setSelName(name)
    play('open')
    unlock('inventory')
  }
  const choose = (id: TabId) => {
    setTab(id)
    play('select')
    const first = inventory.find((it) => id === 'all' || it.type === id)
    if (first && id !== 'all' && item.type !== id) setSelName(first.name)
  }

  // Flèches, Début et Fin pour passer d'un onglet à l'autre
  const onTabKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    const i = TABS.findIndex((t) => t.id === tab)
    const target: Record<string, number> = {
      ArrowRight: (i + 1) % TABS.length,
      ArrowDown: (i + 1) % TABS.length,
      ArrowLeft: (i - 1 + TABS.length) % TABS.length,
      ArrowUp: (i - 1 + TABS.length) % TABS.length,
      Home: 0,
      End: TABS.length - 1,
    }
    if (!(e.key in target)) return
    e.preventDefault()
    const next = target[e.key]
    choose(TABS[next].id)
    tabs.current[next]?.focus()
  }

  return (
    <section id="inventaire" className="forest-floor relative isolate overflow-hidden px-4 py-24 sm:px-6">
      <SectionFoliage section="inventaire" />
      <div className="mx-auto max-w-6xl">
        <ChapterTitle
          chapter="Chapitre III"
          title="Inventaire"
          intro={
            <>
              {/* mobile : la carte de détail est masquée, donc pas d'invitation à inspecter un objet */}
              <span className="sm:hidden">Choisis une page pour voir les objets récoltés.</span>
              <span className="hidden sm:inline">
                Le grimoire des objets récoltés au fil des quêtes. Choisis une page, puis un objet pour l’inspecter.
              </span>
            </>
          }
        />

        <Card3D className="relative mx-auto max-w-5xl lg:pl-24">
          {/* Marque-pages (à gauche du livre sur grand écran, en ligne au-dessus sur mobile) */}
          <div
            role="tablist"
            aria-label="Catégories de l’inventaire"
            className="slim-scroll mb-9 flex gap-2 overflow-x-auto px-1 pb-2 lg:absolute lg:left-0 lg:top-20 lg:mb-0 lg:flex-col lg:gap-3 lg:overflow-visible lg:p-0"
          >
            {TABS.map((t, i) => (
              <button
                key={t.id}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                id={`tab-${i}`}
                aria-controls="inventory-panel"
                tabIndex={tab === t.id ? 0 : -1}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                onClick={() => choose(t.id)}
                onKeyDown={onTabKey}
                className={`book-tab shrink-0 ${tab === t.id ? 'is-active' : ''}`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Le livre */}
          <div className="book relative">
            {/* Plaque du titre, sur la couverture */}
            <div className="book-label absolute -top-6 left-1/2 z-10 -translate-x-1/2 lg:left-14 lg:translate-x-0">
              Grimoire des compétences
            </div>

            <div className="grid gap-2 lg:grid-cols-2 lg:gap-0">
              {/* Page de gauche : le sac */}
              <div
                id="inventory-panel"
                role="tabpanel"
                aria-labelledby={`tab-${TABS.indexOf(current)}`}
                className="book-page book-page-left flex flex-col p-4 pt-8 sm:p-6 sm:pt-9"
              >
                <div className="book-bar mb-4">
                  <span className="book-bar-dot" aria-hidden="true" />
                  <span className="flex-1">{current.title}</span>
                  <span className="text-sm opacity-80">{items.length}</span>
                  <svg viewBox="0 0 12 8" aria-hidden="true" className="h-2 w-3">
                    <path d="M1 7l5-5 5 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </div>

                <motion.ul layout className="grid grid-cols-3 gap-2.5 min-[480px]:grid-cols-4 sm:gap-3">
                  {Array.from({ length: Math.max(slots3, slots4) }, (_, i) => {
                    const it = items[i]
                    if (!it) {
                      return (
                        <li
                          key={`lock-${i}`}
                          aria-hidden="true"
                          className={`min-w-0 ${i >= slots3 ? 'hidden min-[480px]:block' : ''} ${i >= slots4 ? 'min-[480px]:hidden' : ''}`}
                        >
                          <div className="book-slot is-locked">
                            <svg viewBox="0 0 24 24" className="h-7 w-7">
                              <rect
                                x="5"
                                y="10.5"
                                width="14"
                                height="10"
                                rx="2.5"
                                fill="var(--parchment)"
                                stroke="var(--ink)"
                                strokeWidth="1.8"
                              />
                              <path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="var(--ink)" strokeWidth="1.8" />
                              <circle cx="12" cy="15.5" r="1.6" fill="var(--ink)" />
                            </svg>
                          </div>
                          {/* espace réservé pour garder les rangées alignées avec les étiquettes */}
                          <span className="book-slot-name invisible">·</span>
                        </li>
                      )
                    }
                    const on = it.name === item.name
                    return (
                      <motion.li key={it.name} layout className="min-w-0">
                        <motion.button
                          type="button"
                          onClick={() => pick(it.name)}
                          onMouseEnter={() => play('hover')}
                          aria-pressed={on}
                          aria-label={it.name}
                          title={it.name}
                          whileHover={reduce ? undefined : { scale: 1.07, rotate: -3 }}
                          whileTap={reduce ? undefined : { scale: 0.93 }}
                          className={`book-slot w-full ${on ? 'is-selected' : ''}`}
                          style={{ '--rim': TYPE_COLORS[it.type] } as CSSProperties}
                        >
                          <img
                            src={it.icon}
                            alt=""
                            draggable={false}
                            loading="lazy"
                            decoding="async"
                            className="h-[80%] w-[80%] object-contain"
                          />
                        </motion.button>
                        {/* nom toujours visible : plus besoin de cliquer pour savoir ce que c'est */}
                        <span aria-hidden="true" className={`book-slot-name ${on ? 'is-selected' : ''}`}>
                          {it.name}
                        </span>
                      </motion.li>
                    )
                  })}
                </motion.ul>

                <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2 pt-5 text-sm">
                  <span className="font-bold text-inksoft">
                    Objets récoltés :{' '}
                    <span className="text-ink">
                      {inventory.length}/{CAPACITY}
                    </span>
                  </span>
                  <ul className="flex flex-wrap gap-x-3 gap-y-1 text-xs font-bold text-inksoft">
                    {Object.entries(TYPE_COLORS).map(([t, c]) => (
                      <li key={t} className="flex items-center gap-1.5">
                        <span className="h-2.5 w-2.5 rotate-45 border-[1.5px] border-ink" style={{ background: c }} aria-hidden="true" />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Page de droite : la fiche de l'objet, qui se tourne comme une page */}
              {/* masquée sur mobile (moins de 640 px) : la grille suffit, et le succès se débloque au clic sur un objet */}
              <div className="book-page book-page-right relative hidden p-4 pt-8 sm:block sm:p-6 sm:pt-9" aria-live="polite" style={{ perspective: 1400 }}>
                {/* pas de initial={false} ici : il bloquerait les animations en boucle du médaillon au premier affichage */}
                <AnimatePresence mode="wait">
                  <motion.article
                    key={item.name}
                    className="flex h-full flex-col items-center"
                    style={{ transformOrigin: 'left center' }}
                    initial={reduce ? { opacity: 0 } : { opacity: 0, rotateY: -70 }}
                    animate={{ opacity: 1, rotateY: 0 }}
                    exit={reduce ? { opacity: 0 } : { opacity: 0, rotateY: 50 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  >
                    {/* Ruban du nom */}
                    <h3 className="book-ribbon">{item.name}</h3>

                    {/* Médaillon */}
                    <div className="book-medallion relative mt-5">
                      {/* reflets qui tournent lentement dans le médaillon */}
                      <span aria-hidden="true" className="book-medallion-glow" />
                      {/* ombre au sol qui respire avec l'objet */}
                      <motion.span
                        aria-hidden="true"
                        className="absolute bottom-[14%] left-1/2 h-[7%] w-[42%] -translate-x-1/2 rounded-[50%] bg-ink/25 blur-[3px]"
                        animate={reduce ? undefined : { scaleX: [1, 0.82, 1], opacity: [0.9, 0.55, 0.9] }}
                        transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                      />
                      {/* l'objet flotte et se balance doucement */}
                      <motion.img
                        src={item.icon}
                        alt=""
                        draggable={false}
                        className="relative z-10 h-[72%] w-[72%] object-contain drop-shadow-[0_8px_10px_rgba(5,33,27,0.35)]"
                        animate={reduce ? undefined : { y: [0, -9, 0], rotate: [-2.5, 2.5, -2.5] }}
                        transition={{
                          y: { duration: 4, repeat: Infinity, ease: 'easeInOut' },
                          rotate: { duration: 6, repeat: Infinity, ease: 'easeInOut' },
                        }}
                      />
                      {/* petites étincelles qui scintillent autour */}
                      {[
                        { pos: 'left-[16%] top-[20%]', size: 'h-4 w-4', delay: 0 },
                        { pos: 'right-[18%] top-[30%]', size: 'h-3 w-3', delay: 0.9 },
                        { pos: 'bottom-[24%] left-[22%]', size: 'h-3 w-3', delay: 1.7 },
                        { pos: 'bottom-[20%] right-[22%]', size: 'h-4 w-4', delay: 2.4 },
                      ].map((s) => (
                        <motion.svg
                          key={s.pos}
                          viewBox="0 0 20 20"
                          aria-hidden="true"
                          className={`absolute z-20 ${s.pos} ${s.size}`}
                          initial={{ opacity: 0, scale: 0.4 }}
                          animate={reduce ? { opacity: 0.8, scale: 1 } : { opacity: [0, 1, 0], scale: [0.4, 1, 0.4], rotate: [0, 45, 90] }}
                          transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut', delay: s.delay, repeatDelay: 0.8 }}
                        >
                          <path d={STAR_PATH} fill="var(--gold)" stroke="var(--ink)" strokeWidth="1.4" strokeLinejoin="round" />
                        </motion.svg>
                      ))}
                      <span className="book-type absolute -right-2 top-3 z-20" style={{ '--rim': TYPE_COLORS[item.type] } as CSSProperties}>
                        {item.type}
                      </span>
                    </div>

                    {/* Encart de description */}
                    <div className="book-panel mt-5 w-full">
                      <p className="flex items-center gap-2 border-b-2 border-dashed border-ink/20 pb-2 font-display text-lg leading-tight">
                        {item.name}
                        <span className="h-2.5 w-2.5 rotate-45 border-[1.5px] border-ink bg-gold" aria-hidden="true" />
                      </p>
                      <p className="mt-2 leading-relaxed text-inksoft">{item.desc}</p>
                      <ul className="mt-3 space-y-1 text-sm">
                        <li className="flex gap-2">
                          <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-leaf" aria-hidden="true" />
                          <span>
                            <span className="font-extrabold text-leaf">Type : </span>
                            <span className="font-bold">{item.type}</span>
                          </span>
                        </li>
                        {item.seenIn && (
                          <li className="flex gap-2">
                            <span className="mt-1.5 h-2 w-2 shrink-0 rotate-45 bg-leaf" aria-hidden="true" />
                            <span>
                              <span className="font-extrabold text-leaf">Utilisé dans : </span>
                              <span className="font-bold">{item.seenIn}</span>
                            </span>
                          </li>
                        )}
                      </ul>
                    </div>
                  </motion.article>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </Card3D>
      </div>
    </section>
  )
}
