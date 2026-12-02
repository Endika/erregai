import type { Station } from '../core/station'
import type { FuelId } from '../core/fuels'
import type { LatLon } from '../core/geo'
import { priceReference, type PriceReference } from '../core/pricing'
import { t } from '../i18n'
import { stationRow } from './list-logic'

const BANDS = ['cheap', 'mid', 'expensive'] as const
const SVG_NS = 'http://www.w3.org/2000/svg'

// Every store update rebuilds the list; the legend stays as the reader left it.
let legendOpen = false

// The same pills as the rows, so the legend is the thing it explains; opening
// it says what the three words mean.
export function renderBandLegend(radiusKm: number): HTMLElement {
  const legend = document.createElement('details')
  legend.className = 'band-legend'
  legend.open = legendOpen
  legend.addEventListener('toggle', () => {
    legendOpen = legend.open
  })

  const summary = document.createElement('summary')
  summary.className = 'band-legend__summary'
  const scope = document.createElement('span')
  scope.className = 'band-legend__scope'
  scope.textContent = t('band.legend').replace('{radius}', String(radiusKm))
  summary.appendChild(scope)
  for (const band of BANDS) {
    const item = document.createElement('span')
    item.className = 'legend__item'
    item.dataset.band = band
    item.textContent = t(`band.${band}`)
    summary.append(' ', item)
  }
  summary.appendChild(chevron())

  const about = document.createElement('p')
  about.className = 'band-legend__about'
  about.textContent = t('band.legend.about')
  const straightLine = document.createElement('p')
  straightLine.className = 'band-legend__about'
  straightLine.textContent = t('band.legend.straightLine')
  legend.append(summary, about, straightLine)
  return legend
}

function chevron(): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg')
  svg.setAttribute('class', 'band-legend__chevron')
  svg.setAttribute('viewBox', '0 0 12 12')
  svg.setAttribute('aria-hidden', 'true')
  const path = document.createElementNS(SVG_NS, 'path')
  path.setAttribute('d', 'M2.5 4.5 6 8l3.5-3.5')
  svg.appendChild(path)
  return svg
}

export interface ListOptions {
  selectedId?: string
  now?: Date
  // Defaults to the listed stations themselves.
  reference?: PriceReference
}

// Only the states worth interrupting for get a badge: more than half the feed
// is 24 h, so marking those "open" would put a label on most rows and mean
// nothing. `now` is read once per render rather than per row, and injectable
// so tests can pin the clock.
export function renderList(
  container: HTMLElement,
  stations: Station[],
  fuel: FuelId,
  origin: LatLon,
  onSelect: (s: Station) => void,
  { selectedId, now = new Date(), reference = priceReference(stations, fuel) }: ListOptions = {},
): void {
  const list = document.createElement('div')
  list.className = 'station-list'
  let selectedRow: HTMLElement | undefined

  for (const station of stations) {
    const model = stationRow(station, fuel, origin, reference, now)

    const row = document.createElement('button')
    row.type = 'button'
    row.className = 'station-row'
    row.dataset.station = station.id
    if (station.id === selectedId) {
      row.classList.add('is-selected')
      selectedRow = row
    }

    const brand = document.createElement('span')
    brand.className = 'station-row__brand'
    brand.textContent = station.brand

    const priceEl = document.createElement('span')
    priceEl.className = 'station-row__price'
    const value = document.createElement('span')
    value.className = 'station-row__price-value'
    value.textContent = model.price.text
    priceEl.appendChild(value)

    if (model.price.unit) {
      const unit = document.createElement('span')
      unit.className = 'station-row__price-unit'
      unit.setAttribute('aria-hidden', 'true')
      unit.textContent = '€/l'
      priceEl.append(' ', unit)
    }
    if (model.price.band) {
      row.dataset.band = model.price.band
      priceEl.title = model.price.title!
      priceEl.setAttribute('aria-label', model.price.ariaLabel!)
    }

    const head = document.createElement('span')
    head.className = 'station-row__head'
    head.append(brand, priceEl)

    const town = document.createElement('span')
    town.className = 'station-row__town'
    town.textContent = station.town

    const separator = document.createElement('span')
    separator.className = 'station-row__sep'
    separator.setAttribute('aria-hidden', 'true')
    separator.textContent = '·'

    const distance = document.createElement('span')
    distance.className = 'station-row__distance'
    distance.textContent = model.distance

    const meta = document.createElement('span')
    meta.className = 'station-row__meta'
    meta.append(town, separator, distance)
    if (model.badge) {
      const badge = document.createElement('span')
      badge.className = 'station-row__schedule'
      badge.dataset.schedule = model.badge.status
      badge.textContent = t(model.badge.key)
      meta.appendChild(badge)
    }
    if (model.delta !== undefined) {
      const delta = document.createElement('span')
      delta.className = 'station-row__delta'
      delta.setAttribute('aria-hidden', 'true')
      delta.textContent = model.delta
      meta.appendChild(delta)
    }

    row.append(head, meta)
    row.addEventListener('click', () => onSelect(station))
    list.appendChild(row)
  }

  container.replaceChildren(list)
  selectedRow?.scrollIntoView({ block: 'nearest' })
}
