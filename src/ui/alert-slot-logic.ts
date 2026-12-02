import { t } from '../i18n'
import { formatDistance, formatPrice } from '../i18n/format'
import type { FuelId } from '../core/fuels'

export type AlertKind = 'radar' | 'cheapest' | 'fuel'

export interface SlotAlert {
  kind: AlertKind
  key: string
  label: string
  // The radar or station behind the alert; the key changes on every fix, this does not.
  id?: string
  // Where the key opens with a station's name, the part that may be cut short.
  brand?: string
}

export interface AlertSlot {
  primary: SlotAlert
  more: SlotAlert[]
}

// Stryker disable next-line StringLiteral: an unlisted kind has index -1, which already sorts first, where the radar belongs
const PRIORITY: readonly AlertKind[] = ['radar', 'cheapest', 'fuel']

// One alert gets the slot; a hazard always outranks a price.
export function composeSlot(alerts: readonly SlotAlert[]): AlertSlot | undefined {
  const ranked = [...alerts].sort((a, b) => PRIORITY.indexOf(a.kind) - PRIORITY.indexOf(b.kind))
  const [primary, ...more] = ranked
  return primary ? { primary, more } : undefined
}

export function radarKey(km: number): string {
  return `${t('trip.slot.radar')} · ${formatDistance(km)}`
}

export function cheapestLabel(fuel: FuelId): string {
  return t('trip.cheapestAhead').replace('{fuel}', t(`fuel.${fuel}`))
}

export function fuelKey(brand: string, price: number, km: number): string {
  return `${brand} ${formatPrice(price)} · ${formatDistance(km)}`
}

// Which alert leads the slot: the same radar drawing nearer is not a new alert.
export function slotId(slot: AlertSlot | undefined): string {
  return slot ? `${slot.primary.kind}:${slot.primary.id ?? slot.primary.key}` : ''
}

// A long station name is cut on its own, so price and distance always show.
export function splitKey(alert: SlotAlert): { brand: string; rest: string } | undefined {
  const { key, brand } = alert
  if (!brand || !key.startsWith(`${brand} `)) return undefined
  return { brand, rest: key.slice(brand.length + 1) }
}
