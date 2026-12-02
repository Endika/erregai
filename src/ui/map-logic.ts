import type { FuelId } from '../core/fuels'
import type { LatLon } from '../core/geo'
import { priceOf, stationBand, type PriceBand, type PriceReference } from '../core/pricing'
import { serviceAreaStatus, type ServiceArea } from '../core/services'
import type { Station } from '../core/station'
import { t } from '../i18n'
import { formatPrice } from '../i18n/format'
import { radiusBounds } from './map-frame'
import { glyphSvg, type Glyph } from './map-icons'
import { scheduleLabelKey } from './schedule-label'

export type MarkerKind = PriceBand | 'unknown' | 'user' | 'radar' | 'services'

const FALLBACK_MARKER_COLOR = '#666666'
const SELECTED_STROKE = '#111111'
const PIN_SIZE = 26
const PIN_SIZE_SELECTED = 34
// Room for the edge pins' discs, so a station right on the radius is not cut.
const FIT_PADDING_PX = 16
const RADARS_UNDER_Z = '590'
const RADARS_ON_TOP_Z = '620'

// A colour the sheet does not define stays visible instead of vanishing.
export function markerColor(cssValue: string): string {
  return cssValue.trim() || FALLBACK_MARKER_COLOR
}

export interface PinLook {
  fill: string
  glyphColor: string
  ring: string
  ringWidth: number
}

// A round pin carrying a glyph: colour carries the meaning, the glyph says what
// kind of thing it is. The legend draws the same disc, so the key never drifts.
export function pinDiscHtml(glyph: Glyph, size: number, look: PinLook): string {
  const shadow = `0 0 0 ${look.ringWidth}px ${look.ring}, 0 1px 3px rgba(0, 0, 0, 0.35)`
  const style = `background:${look.fill};color:${look.glyphColor};box-shadow:${shadow}`
  return `<span class="map-pin__disc" style="${style}">${glyphSvg(glyph, Math.round(size * 0.6))}</span>`
}

// Anchored on its centre, so the pin sits exactly where the point is.
export function pinIconBox(size: number) {
  return {
    iconSize: [size, size] as [number, number],
    iconAnchor: [size / 2, size / 2] as [number, number],
    popupAnchor: [0, -size / 2] as [number, number],
    tooltipAnchor: [0, -size / 2] as [number, number],
  }
}

export interface StationPin {
  kind: MarkerKind
  size: number
  ring: string
  ringWidth: number
  zIndexOffset: number
  tooltip: string
}

export function stationPin(
  station: Station,
  fuel: FuelId,
  reference: PriceReference | undefined,
  selected: boolean,
): StationPin {
  const price = priceOf(station, fuel)
  const priceLabel = price !== undefined ? formatPrice(price) : '—'
  return {
    kind: stationBand(station, fuel, reference) ?? 'unknown',
    size: selected ? PIN_SIZE_SELECTED : PIN_SIZE,
    ring: selected ? SELECTED_STROKE : '#ffffff',
    ringWidth: selected ? 3 : 2,
    zIndexOffset: selected ? 1000 : 0,
    tooltip: `${station.brand} · ${priceLabel}`,
  }
}

export interface ServicePopupModel {
  title: string
  services?: string
  // No hours tagged means no claim: neither "open" nor "closed" is shown.
  hours?: { status: string; label: string; text: string }
}

export function servicePopupModel(area: ServiceArea, now: Date): ServicePopupModel {
  const model: ServicePopupModel = { title: area.name ?? t('services.unnamed') }
  if (area.services.length > 0) {
    model.services = area.services.map((kind) => t(`services.kind.${kind}`)).join(' · ')
  }
  const status = serviceAreaStatus(area, now)
  const key = scheduleLabelKey(status)
  if (key && area.hours) model.hours = { status, label: t(key), text: area.hours }
  return model
}

export function radarPaneZIndex(onTop: boolean): string {
  return onTop ? RADARS_ON_TOP_Z : RADARS_UNDER_Z
}

export interface FitView {
  corners: [[number, number], [number, number]]
  padding: [number, number]
}

export function radiusFit(pos: LatLon, radiusKm: number): FitView {
  const { south, west, north, east } = radiusBounds(pos, radiusKm)
  return {
    corners: [
      [south, west],
      [north, east],
    ],
    padding: [FIT_PADDING_PX, FIT_PADDING_PX],
  }
}

// A detached container measures 0×0 between tabs; sizing to that would pan the
// view by half the map.
export function canResizeMap(connected: boolean, width: number, height: number): boolean {
  return connected && width > 0 && height > 0
}

const BANDS = ['cheap', 'mid', 'expensive'] as const

// A key in miniature: the three band colours, each against a line of text.
export function legendToggleIcon(): string {
  const lines = BANDS.map((kind, i) => {
    const y = 6 + i * 6
    return (
      `<circle cx="5" cy="${y}" r="2.75" style="fill:var(--map-marker-${kind})"/>` +
      `<path d="M10.5 ${y}H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`
    )
  })
  return `<svg class="map-legend__icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">${lines.join('')}</svg>`
}
