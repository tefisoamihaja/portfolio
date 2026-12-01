import type { ReactNode } from 'react'
import { useGame } from '../game/GameContext'

type Props = {
  children: ReactNode
  /** Sélectionné au clavier : affiche la version jaune */
  active?: boolean
  href: string
  onFocus?: () => void
  onMouseEnter?: () => void
  onMouseLeave?: () => void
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
  onFocus,
  onMouseEnter,
  onMouseLeave,
  className = '',
  variant = 'primary',
  size = 'md',
}: Props) {
  const { play } = useGame()
  const cls = `btn btn-${variant} ${size === 'md' ? '' : `btn-${size}`} ${active ? 'is-active' : ''} ${className}`

  return (
    <a
      href={href}
      className={cls}
      onMouseEnter={() => {
        onMouseEnter?.()
        play('hover')
      }}
      onMouseLeave={onMouseLeave}
      onFocus={onFocus}
      onClick={() => play('select')}
    >
      {children}
    </a>
  )
}
