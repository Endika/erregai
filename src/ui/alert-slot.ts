import { t } from '../i18n'
import { splitKey, type AlertSlot, type SlotAlert } from './alert-slot-logic'

// The slot keeps its height with or without an alert, so nothing below it moves
// when one comes or goes; a new alert fades in where the last one was.
export function renderSlotArea(
  slot: AlertSlot | undefined,
  { entering = false }: { entering?: boolean } = {},
): HTMLElement {
  const area = document.createElement('div')
  area.className = 'trip-view__slot'
  area.classList.toggle('trip-view__slot--enter', entering)
  if (slot) {
    area.appendChild(renderSlot(slot))
  } else {
    const empty = document.createElement('p')
    empty.className = 'trip-view__slot-empty'
    empty.textContent = t('trip.slot.empty')
    area.appendChild(empty)
  }
  return area
}

export function renderSlot(slot: AlertSlot): HTMLElement {
  const wrap = document.createElement('div')
  wrap.className = 'trip-view__alerts'

  const banner = document.createElement('div')
  banner.className = `trip-view__banner trip-view__banner--${slot.primary.kind}`
  const key = document.createElement('span')
  key.className = 'trip-view__banner-key'
  appendKey(key, slot.primary, 'trip-view__banner-brand')
  const label = document.createElement('span')
  label.className = 'trip-view__banner-label'
  label.textContent = slot.primary.label
  banner.append(key, label)
  wrap.appendChild(banner)

  if (slot.more.length > 0) {
    const more = document.createElement('p')
    more.className = 'trip-view__alerts-more'
    for (const [i, alert] of slot.more.entries()) {
      if (i > 0) more.append(' ')
      const item = document.createElement('span')
      item.className = `trip-view__more trip-view__more--${alert.kind}`
      const tag = document.createElement('span')
      tag.className = 'trip-view__more-tag'
      tag.textContent = `+ ${t(`trip.slot.more.${alert.kind}`)}:`
      item.append(tag, ' ')
      appendKey(item, alert, 'trip-view__more-brand')
      more.appendChild(item)
    }
    wrap.appendChild(more)
  }
  return wrap
}

function appendKey(parent: HTMLElement, alert: SlotAlert, brandClass: string): void {
  const parts = splitKey(alert)
  if (!parts) {
    parent.append(alert.key)
    return
  }
  const name = document.createElement('span')
  name.className = brandClass
  name.textContent = parts.brand
  const rest = document.createElement('span')
  rest.className = 'trip-view__key-rest'
  rest.textContent = parts.rest
  parent.append(name, ' ', rest)
}
