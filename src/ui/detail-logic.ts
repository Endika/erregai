import { readableAddress } from '../core/address'
import { FUELS, type FuelId } from '../core/fuels'
import { haversineKm, type LatLon } from '../core/geo'
import {
  centsFromAverage,
  priceOf,
  stationBand,
  type PriceBand,
  type PriceReference,
} from '../core/pricing'
import type { Station } from '../core/station'
import { t } from '../i18n'
import { averageDelta, formatKm, formatPrice } from '../i18n/format'

// Deep-link that respects the device's default maps app: Apple Maps on iOS
// (which does not handle geo:), the OS chooser via geo: elsewhere (Android
// respects the user's default; desktop browsers offer their handler).
export function mapsHref(station: Station, userAgent: string): string {
  const { lat, lon } = station.pos
  const label = encodeURIComponent(station.brand)
  return /iP(hone|ad|od)/.test(userAgent)
    ? `https://maps.apple.com/?ll=${lat},${lon}&q=${label}`
    : `geo:${lat},${lon}?q=${lat},${lon}(${label})`
}

export function addressLine(station: Station): string {
  return `${readableAddress(station.address)}, ${station.town}`
}

export interface PricedFuel {
  id: FuelId
  i18nKey: string
  text: string
}

export function pricedFuels(station: Station, except?: FuelId): PricedFuel[] {
  return FUELS.flatMap(({ id, i18nKey }) => {
    const price = station.prices[id]
    return price === undefined || id === except ? [] : [{ id, i18nKey, text: formatPrice(price) }]
  })
}

export function otherFuelsLabel(count: number): string {
  return t('detail.otherFuels').replace('{n}', String(count))
}

export interface DetailLead {
  fuelKey: string
  price?: { text: string; band?: { id: PriceBand; text: string }; delta?: string }
  distance?: string
}

export function detailLead(
  station: Station,
  fuel: FuelId,
  origin: LatLon | undefined,
  reference: PriceReference | undefined,
): DetailLead {
  const value = priceOf(station, fuel)
  const lead: DetailLead = { fuelKey: FUELS.find((f) => f.id === fuel)?.i18nKey ?? fuel }
  if (value !== undefined) {
    const band = stationBand(station, fuel, reference)
    const cents = centsFromAverage(value, reference)
    lead.price = {
      text: formatPrice(value),
      band: band && { id: band, text: t(`band.${band}`) },
      delta: cents !== undefined ? averageDelta(cents) : undefined,
    }
  }
  if (origin) lead.distance = formatKm(haversineKm(origin, station.pos))
  return lead
}
