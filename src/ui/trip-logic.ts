import { cheapAhead, type FuelAlertMode, type FuelHit } from '../core/fuel-alert'
import type { FuelId } from '../core/fuels'
import { haversineKm, type LatLon } from '../core/geo'
import { priceOf, radiusReference, stationBand, type PriceReference } from '../core/pricing'
import { radarsAhead, type Radar, type RadarHit } from '../core/radars'
import type { Station } from '../core/station'
import { t } from '../i18n'
import { formatDate, formatKm } from '../i18n/format'
import { cheapestLabel, fuelKey, radarKey, type SlotAlert } from './alert-slot-logic'
import { priceCell, type PriceCell } from './price-cell'
import { radarAlertLabel } from './radar-list-logic'

export const CORRIDOR_DEG = 45
// Mid-trip only the best few stations ahead are listed; the rest wait behind a toggle.
export const AHEAD_ROWS = 3
// Max radars drawn as icons on the trip map (bounds DOM/Leaflet in dense areas).
const RADAR_LAYER_CAP = 60

export type GpsStatus = 'waiting' | 'active' | 'lost'
// 'heading': fixes are arriving but the car has not moved far enough to tell where it is going.
export type GpsLine = GpsStatus | 'heading'

export function gpsLine(gps: GpsStatus, headingDeg: number | undefined): GpsLine {
  return gps === 'active' && headingDeg === undefined ? 'heading' : gps
}

// The slot measures the distance from the latest fix; a radar alert keeps
// where the radar is and on which road.
export interface RadarAlert {
  id: string
  target: LatLon
  radar: Radar
}

export type TripStart = 'denied' | 'radarsOnly' | 'setup' | 'running'

// What the view offers before and during a trip: a refused location blocks Start,
// no prices leave only the radars, and a running trip shows its alerts.
export function tripStart(
  active: boolean,
  locationDenied: boolean,
  pricesUnavailable: boolean,
): TripStart {
  if (active) return 'running'
  if (locationDenied) return 'denied'
  return pricesUnavailable ? 'radarsOnly' : 'setup'
}

// radarsAhead treats an undefined heading as "everything around"; on a trip, an
// unknown direction means nothing is ahead yet.
export function radarHitsAhead(
  pos: LatLon,
  heading: number | undefined,
  radars: readonly Radar[],
  radiusKm: number,
): RadarHit[] {
  if (heading === undefined) return []
  return radarsAhead(pos, heading, radars, { radiusKm, corridorDeg: CORRIDOR_DEG })
}

export function radarLayerRadars(
  pos: LatLon,
  heading: number | undefined,
  radars: readonly Radar[],
  radiusKm: number,
): Radar[] {
  return radarHitsAhead(pos, heading, radars, radiusKm)
    .slice(0, RADAR_LAYER_CAP)
    .map((h) => h.radar)
}

export interface FuelAlertConfig {
  fuel: FuelId
  radiusKm: number
  alertDistanceKm: number
  mode: FuelAlertMode
}

export function fuelHitsAhead(
  pos: LatLon,
  heading: number | undefined,
  stations: readonly Station[],
  cfg: FuelAlertConfig,
): FuelHit[] {
  if (heading === undefined) return []
  return cheapAhead(pos, heading, stations, { ...cfg, corridorDeg: CORRIDOR_DEG })
}

export interface NewRadarAlert {
  banner: RadarAlert
  body: string
  spoken: string
}

export function newRadarAlert(nearest: RadarHit): NewRadarAlert {
  const { radar, distanceKm } = nearest
  const body = t('radar.alert.body').replace('{via}', radar.via)
  return {
    banner: { id: radar.id, target: { lat: radar.lat, lon: radar.lon }, radar },
    body,
    spoken: `${radarKey(distanceKm)}. ${body}`,
  }
}

// A radar that is no longer ahead has been passed; a hazard banner left behind
// would show a distance to something already behind the car.
export function bannerWhileAhead(
  banner: RadarAlert | undefined,
  hits: readonly RadarHit[],
): RadarAlert | undefined {
  return banner && hits.some((h) => h.radar.id === banner.id) ? banner : undefined
}

export function spokenAlert(alert: SlotAlert): string {
  return `${alert.key}. ${alert.label}`
}

export function fuelAlertBody(station: Station): string {
  return t('fuel.alert.body').replace('{brand}', station.brand)
}

function stationKey(station: Station, fuel: FuelId, pos: LatLon): string {
  return fuelKey(station.brand, priceOf(station, fuel)!, haversineKm(pos, station.pos))
}

export function cheapestAlert(station: Station, fuel: FuelId, pos: LatLon): SlotAlert {
  return {
    kind: 'cheapest',
    id: station.id,
    brand: station.brand,
    key: stationKey(station, fuel, pos),
    label: cheapestLabel(fuel),
  }
}

export function nearbyAlert(station: Station, fuel: FuelId, pos: LatLon): SlotAlert {
  return {
    kind: 'fuel',
    id: station.id,
    brand: station.brand,
    key: stationKey(station, fuel, pos),
    label: t('fuel.alert.title'),
  }
}

export interface LiveAlertsInput {
  pos: LatLon | undefined
  radar: RadarAlert | undefined
  // The fuel the station alerts were measured in, and the one chosen now.
  tripFuel: FuelId | undefined
  fuel: FuelId
  ahead: readonly Station[]
  cheapestId: string | undefined
  nearbyId: string | undefined
}

// Every alert is rebuilt from the latest fix, so a station that is no longer
// ahead drops out, and the cheapest one can only ever be the list's best row.
export function liveAlerts(input: LiveAlertsInput): SlotAlert[] {
  const { pos, radar, tripFuel, fuel, ahead, cheapestId, nearbyId } = input
  if (!pos) return []
  const alerts: SlotAlert[] = []
  if (radar) {
    alerts.push({
      kind: 'radar',
      id: radar.id,
      key: radarKey(haversineKm(pos, radar.target)),
      label: radarAlertLabel(radar.radar),
    })
  }
  if (tripFuel !== fuel) return alerts
  const best = ahead[0]
  const cheapest = best && best.id === cheapestId ? best : undefined
  if (cheapest) alerts.push(cheapestAlert(cheapest, fuel, pos))
  const nearby = ahead.find((s) => s.id === nearbyId)
  if (nearby && nearby !== cheapest) alerts.push(nearbyAlert(nearby, fuel, pos))
  return alerts
}

export function visibleAhead(ahead: readonly Station[], showAll: boolean): readonly Station[] {
  return showAll ? ahead : ahead.slice(0, AHEAD_ROWS)
}

export function hasAheadToggle(ahead: readonly Station[]): boolean {
  return ahead.length > AHEAD_ROWS
}

export function aheadToggleText(showAll: boolean, count: number): string {
  return showAll ? t('trip.ahead.showFewer') : t('trip.ahead.showAll').replace('{n}', String(count))
}

// Banded against the whole radius like the List, not the few stations ahead,
// or the same price would be cheap here and dear there.
export function aheadReference(
  given: PriceReference | undefined,
  stations: readonly Station[],
  fuel: FuelId,
  origin: LatLon | undefined,
  radiusKm: number,
): PriceReference | undefined {
  if (given) return given
  return origin ? radiusReference(stations, fuel, origin, radiusKm) : undefined
}

export interface AheadRow {
  best: boolean
  selected: boolean
  distance?: string
  price: PriceCell
}

// update.ahead is sorted by price, the only order a trip needs: its head is the
// cheapest, and the first few rows are the best on offer.
export function aheadRow(
  station: Station,
  fuel: FuelId,
  origin: LatLon | undefined,
  reference: PriceReference | undefined,
  bestId: string | undefined,
  selectedId: string | undefined,
): AheadRow {
  return {
    best: station.id === bestId,
    selected: station.id === selectedId,
    distance: origin ? formatKm(haversineKm(origin, station.pos)) : undefined,
    price: priceCell(priceOf(station, fuel), stationBand(station, fuel, reference)),
  }
}

export function radarNoticeText(datasetDate: string): string {
  const dataset = t('radar.notice.dataset').replace('{date}', formatDate(datasetDate))
  return `${t('radar.notice.coverage')} ${dataset}`
}
