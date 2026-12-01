import { useEffect, type RefObject } from 'react'

const FOCUSABLE = 'a[href], button:not(:disabled), input, select, textarea, [tabindex]:not([tabindex="-1"])'

/**
 * Focus d'une fenêtre modale : placé sur `initial` à l'ouverture, gardé dans la fenêtre avec Tab,
 * puis rendu à l'élément d'origine à la fermeture.
 * `open` : toute valeur vraie ouvre la fenêtre (ex. l'id du succès affiché).
 */
export function useDialogFocus(open: unknown, dialog: RefObject<HTMLElement | null>, initial: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!open) return
    const previous = document.activeElement
    // preventScroll : sur un écran bas, la fenêtre s'ouvre sur son titre
    initial.current?.focus({ preventScroll: true })

    const onKey = (e: KeyboardEvent) => {
      const box = dialog.current
      if (e.key !== 'Tab' || !box) return
      const items = [...box.querySelectorAll<HTMLElement>(FOCUSABLE)]
      if (!items.length) return
      const first = items[0]
      const last = items[items.length - 1]
      const current = document.activeElement
      if (!box.contains(current) || current === (e.shiftKey ? first : last)) {
        e.preventDefault()
        ;(e.shiftKey ? last : first).focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      if (previous instanceof HTMLElement) previous.focus({ preventScroll: true })
    }
  }, [open, dialog, initial])
}
