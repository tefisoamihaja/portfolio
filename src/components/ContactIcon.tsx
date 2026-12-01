import type { ReactNode } from 'react'

export type ContactId = 'whatsapp' | 'email' | 'cv'

/*
 * Icônes dessinées dans la DA des autres icônes du site (public/icons/*.png) :
 * gros contour noir, aplats crème / vert forêt / vert citron / or / bleu ciel,
 * petits reflets blancs et une branche de feuilles qui dépasse.
 * L'icône email est l'image d'origine (public/icons/email.png).
 */
const C = {
  ink: '#121614',
  cream: '#f4ecd0',
  creamShade: '#e2d5a4',
  forest: '#0e4536',
  lime: '#8cc43f',
  leaf: '#6fb23c',
  leafDark: '#4a8a2a',
  gold: '#f2c230',
  sky: '#7fcbe3',
}
const LINE = { stroke: C.ink, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

/** Une feuille (pointe à droite), posée en (x, y) et tournée de `r` degrés */
function Leaf({ x, y, r, s = 1 }: { x: number; y: number; r: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      {/* deux tons comme sur les autres icônes : moitié claire au-dessus de la nervure, moitié foncée dessous */}
      <path d="M0 0C8-16 28-22 44-16 36 2 16 10 0 0z" fill={C.leafDark} />
      <path d="M0 0C8-16 28-22 44-16 30-10 16-4 0 0z" fill={C.lime} />
      <path d="M0 0C8-16 28-22 44-16 36 2 16 10 0 0z" fill="none" {...LINE} strokeWidth={5} />
      <path d="M4-1C16-5 28-10 40-15" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" />
    </g>
  )
}

const ICONS: Record<'whatsapp' | 'cv', ReactNode> = {
  // Bulle de discussion verte + combiné de téléphone
  whatsapp: (
    <svg viewBox="0 0 160 160" aria-hidden="true" className="h-10 w-10">
      <path d="M76 14C42 14 16 38 16 70c0 13 4 24 12 33l-8 33 33-12c7 3 15 5 23 5 34 0 60-24 60-59S110 14 76 14z" fill={C.lime} {...LINE} />
      <circle cx="76" cy="70" r="42" fill={C.cream} {...LINE} strokeWidth={5} />
      <path
        transform="translate(50 44) scale(2.15)"
        d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z"
        fill={C.forest}
        stroke={C.ink}
        strokeWidth={2.4}
        strokeLinejoin="round"
      />
      <path d="M40 40c4-6 10-11 17-14" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" />
      <path d="M56 52c2-2 4-3 6-4" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.85} />
      {/* branche de feuilles au premier plan, en bas à droite */}
      <Leaf x={100} y={124} r={-35} s={1.05} />
      <Leaf x={100} y={126} r={15} s={0.95} />
    </svg>
  ),
  // Feuille de CV à bandeau vert + médaillon doré avec flèche de téléchargement
  cv: (
    <svg viewBox="0 0 160 160" aria-hidden="true" className="h-10 w-10">
      <path d="M38 12h56l26 26v96a8 8 0 0 1-8 8H38a8 8 0 0 1-8-8V20a8 8 0 0 1 8-8z" fill={C.cream} {...LINE} />
      <path d="M33 22a8 8 0 0 1 8-8h50v40H33z" fill={C.forest} />
      <path d="M30 54h66" fill="none" {...LINE} strokeWidth={5} />
      <path d="M94 12v20a6 6 0 0 0 6 6h20" fill={C.creamShade} {...LINE} />
      <text
        x="62"
        y="46"
        textAnchor="middle"
        fontFamily="Nunito, Arial, sans-serif"
        fontWeight={900}
        fontSize="28"
        fill={C.cream}
        stroke={C.ink}
        strokeWidth={1.5}
        paintOrder="stroke"
      >
        CV
      </text>
      <path d="M44 72h44M44 88h36M44 104h28" fill="none" stroke={C.creamShade} strokeWidth={6} strokeLinecap="round" />
      <circle cx="112" cy="112" r="30" fill={C.gold} {...LINE} />
      <circle cx="112" cy="112" r="20" fill={C.sky} {...LINE} strokeWidth={4} />
      <path d="M112 100v22m-9-9 9 9 9-9" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M98 94c3-3 6-5 10-6" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" />
      <path d="M40 66c0-3 1-6 3-8" fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      {/* branche de feuilles au premier plan, en bas à gauche */}
      <Leaf x={52} y={126} r={215} s={1} />
      <Leaf x={52} y={128} r={172} s={0.9} />
    </svg>
  ),
}

export default function ContactIcon({ id }: { id: ContactId }) {
  if (id === 'email') return <img src="./icons/email.png" alt="" draggable={false} className="h-10 w-10 object-contain" />
  return <>{ICONS[id]}</>
}
