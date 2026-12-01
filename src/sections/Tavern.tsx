import { useEffect, useRef, useState } from 'react'
import { useInView, useReducedMotion } from 'framer-motion'
import ChapterTitle from '../components/ChapterTitle'
import Card3D from '../components/Card3D'
import SectionFoliage from '../components/Foliage'
import TalkingAvatar, { EXPRESSIONS } from '../components/TalkingAvatar'
import { profile, tavernLines } from '../data/content'
import { useGame } from '../game/GameContext'

export default function Tavern() {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()
  const { play, unlock } = useGame()
  const [line, setLine] = useState(0)
  const [chars, setChars] = useState(0)
  const text = tavernLines[line]
  const typing = chars < text.length
  const last = line === tavernLines.length - 1

  // Précharge les autres expressions : pas de personnage vide au changement de réplique
  useEffect(() => {
    if (!inView) return
    EXPRESSIONS.forEach((e) => {
      new Image().src = e.src
    })
  }, [inView])

  // Machine à écrire
  useEffect(() => {
    if (!inView) return
    if (reduce) {
      setChars(text.length)
      return
    }
    if (!typing) return
    const id = setTimeout(() => {
      setChars((c) => c + 1)
      if (chars % 3 === 0) play('type')
    }, 24)
    return () => clearTimeout(id)
  }, [inView, reduce, typing, chars, text.length, play])

  useEffect(() => {
    if (last && !typing) unlock('tavern')
  }, [last, typing, unlock])

  const next = () => {
    if (typing) {
      setChars(text.length)
      return
    }
    if (!last) {
      play('select')
      setLine((l) => l + 1)
      setChars(0)
    }
  }

  return (
    <section id="taverne" className="forest-floor relative isolate overflow-x-clip px-4 pb-16 pt-24 sm:px-6">
      <SectionFoliage section="taverne" />
      <div className="mx-auto max-w-5xl">
        <ChapterTitle chapter="Chapitre VI" title="La taverne" />

        <div ref={ref}>
          <Card3D className="tavern-scene tavern-frame relative">
            {/* Scène façon dialogue de jeu : Tefy en grand à gauche, devant la boîte de dialogue */}
            <div className="relative overflow-hidden rounded-[1.3rem] md:h-[470px]">
              {/* Décor : intérieur de taverne en 2D (lineart + couleurs simples, style de l'image du héros) */}
              <img
                src="./ui/tavern-bg.jpg"
                alt=""
                aria-hidden="true"
                draggable={false}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover object-[50%_35%]"
              />

              {/* Le PNJ : une expression par réplique */}
              <div className="relative z-20 h-[320px] sm:h-[380px] md:absolute md:inset-y-0 md:left-[2%] md:h-full md:w-[34%]">
                <TalkingAvatar
                  expression={line}
                  className="absolute bottom-0 left-1/2 h-full w-auto -translate-x-1/2 aspect-[440/688] drop-shadow-[6px_10px_14px_rgba(0,0,0,0.55)]"
                />
              </div>

              {/* Boîte de dialogue (Tefy passe devant son bord gauche sur grand écran) */}
              <div className="relative z-10 px-3 pb-4 pt-9 md:absolute md:bottom-5 md:left-[30%] md:right-5 md:p-0">
                {/* Lecteurs d'écran : la réplique entière, une seule fois (pas lettre par lettre) */}
                <p className="sr-only" aria-live="polite">
                  Réplique {line + 1} sur {tavernLines.length} : {text}
                </p>
                <button
                  type="button"
                  onClick={next}
                  className="tavern-box relative block min-h-[186px] w-full cursor-pointer px-6 pb-16 pt-10 text-left text-ink md:pl-14"
                  aria-label={typing ? 'Afficher tout le texte' : last ? 'Dialogue terminé' : 'Réplique suivante'}
                >
                  {/* nom, dans un encadré au style des boutons, posé sur le bord de la boîte */}
                  <span className="absolute -top-5 left-5 md:left-12">
                    <span className="btn is-active btn-static font-display text-xl tracking-[0.08em]">{profile.name}</span>
                  </span>

                  <p className="text-lg font-semibold leading-relaxed" aria-hidden="true">
                    {text.slice(0, chars)}
                    <span className="invisible">{text.slice(chars)}</span>
                  </p>

                  {/* progression : un losange par réplique */}
                  <span className="absolute bottom-6 left-6 flex gap-1.5 md:left-14" aria-hidden="true">
                    {tavernLines.map((_, i) => (
                      <span
                        key={i}
                        className={`h-2.5 w-2.5 rotate-45 border-[1.5px] border-ink ${i <= line ? 'bg-gold' : 'bg-parchmentdark'}`}
                      />
                    ))}
                  </span>
                  {!typing && !last && (
                    <span
                      className="blink absolute bottom-4 left-20 hidden min-[360px]:block text-xl text-ink md:left-28"
                      aria-hidden="true"
                    >
                      ▼
                    </span>
                  )}
                </button>

                {/* Envoyer un email : disponible pendant toute la conversation (l'adresse n'est pas affichée) */}
                <div className="absolute bottom-6 right-5 md:bottom-2">
                  <a href={`mailto:${profile.email}`} onClick={() => play('select')} className="btn btn-light btn-sm min-h-11">
                    Envoyer un email
                  </a>
                </div>
              </div>
            </div>
          </Card3D>
        </div>
      </div>
    </section>
  )
}
