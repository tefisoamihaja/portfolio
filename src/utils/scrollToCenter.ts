/** Centre `item` dans `box` en défilant horizontalement, si `box` déborde */
export function scrollToCenter(box: Element, item: Element, behavior: ScrollBehavior) {
  if (box.scrollWidth <= box.clientWidth) return
  const b = box.getBoundingClientRect()
  const i = item.getBoundingClientRect()
  box.scrollTo({ left: box.scrollLeft + i.left - b.left - (b.width - i.width) / 2, behavior })
}
