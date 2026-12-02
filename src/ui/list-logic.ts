import type { FuelId } from '../core/fuels'
import { haversineKm, type LatLon } from '../core/geo'
import { centsFromAverage, priceOf, stationBand, type PriceReference } from '../core/pricing'
import { parseSchedule, scheduleStatus, type ScheduleStatus } from '../core/schedule'
import type { Station } from '../core/station'
import { formatKm, rowAverageDelta } from '../i18n/format'
import { priceCell, type PriceCell } from './price-cell'
import { rowBadgeKey } from './schedule-label'

export interface StationRow {
  price: PriceCell
  distance: string
  badge?: { status: ScheduleStatus; key: string }
  // A word next to the colour, so the band never rests on hue alone.
  delta?: string
}

export function stationRow(
  station: Station,
  fuel: FuelId,
  origin: LatLon,
  reference: PriceReference | undefined,
  now: Date,
): StationRow {
  const price = priceOf(station, fuel)
  const cents = price !== undefined ? centsFromAverage(price, reference) : undefined
  const status = scheduleStatus(parseSchedule(station.schedule), now)
  const badgeKey = rowBadgeKey(status)
  return {
    price: priceCell(price, stationBand(station, fuel, reference), cents),
    distance: formatKm(haversineKm(origin, station.pos)),
    badge: badgeKey ? { status, key: badgeKey } : undefined,
    delta: cents !== undefined ? rowAverageDelta(cents) : undefined,
  }
}
