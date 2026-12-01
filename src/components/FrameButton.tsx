import type { ReactNode } from 'react'
import { useGame } from '../game/GameContext'

type Props = {
  children: ReactNode
  /** Sélectionné au clavier : affiche la version jaune */
  active?: boolean
  href?: string
  onClick?: () => void
  onFocus?: () => void
  onMouseEnter?: () => void
  onMouseLeave?: () => void
  external?: boolean
  className?: string
  /** primary : blanc · secondary : contour (voir .btn dans index.css) */
  variant?: 'primary' | 'secondary'
  size?: 'sm' | 'md' | 'lg'
}

/** Bouton du jeu, avec sons au survol et au clic */
export default function FrameButton({
  children,
  active,
  href,
  onClick,
  onFocus,
  onMouseEnter,
  onMouseLeave,
  external,
  className = '',
  variant = 'primary',
  size = 'md',
}: Props) {
  const { play } = useGame()
  const cls = `btn btn-${variant} ${size === 'md' ? '' : `btn-${size}`} ${active ? 'is-active' : ''} ${className}`

  const events = {
    onMouseEnter: () => {
      onMouseEnter?.()
      play('hover')
    },
    onMouseLeave,
    onFocus,
    onClick: () => {
      play('select')
      onClick?.()
    },
  }

  return href ? (
    <a href={href} className={cls} {...events} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
      {children}
    </a>
  ) : (
    <button type="button" className={cls} {...events}>
      {children}
    </button>
  )
}
