import type { Station } from '../core/station'
import type { FuelId } from '../core/fuels'
import type { LatLon } from '../core/geo'
import type { PriceReference } from '../core/pricing'
import { parseSchedule, scheduleStatus } from '../core/schedule'
import { t } from '../i18n'
import { readableSchedule } from '../core/address'
import { glyphSvg, type Glyph } from './map-icons'
import {
  addressLine,
  detailLead,
  mapsHref,
  otherFuelsLabel,
  pricedFuels,
  type PricedFuel,
} from './detail-logic'
import { scheduleLabelKey } from './schedule-label'

export function mapsUrl(station: Station): string {
  return mapsHref(station, navigator.userAgent)
}

// `reference` must be the one the list and the map band against, so the card
// and the row it came from never disagree on cheap/mid/expensive.
export interface DetailContext {
  fuel: FuelId
  origin?: LatLon
  reference?: PriceReference
  // The maps app takes the page to the background, where trip alerts stop.
  tripActive?: boolean
}

let noteCounter = 0

function directionsNote(directions: HTMLAnchorElement): HTMLElement {
  const note = document.createElement('p')
  note.id = `directions-note-${++noteCounter}`
  note.className = 'station-detail__directions-note'
  note.textContent = t('detail.directions.tripNote')
  directions.setAttribute('aria-describedby', note.id)
  return note
}

function renderLead(station: Station, { fuel, origin, reference }: DetailContext): HTMLElement {
  const model = detailLead(station, fuel, origin, reference)
  const lead = document.createElement('div')
  lead.className = 'station-detail__lead'

  const fuelLabel = document.createElement('p')
  fuelLabel.className = 'station-detail__lead-fuel'
  fuelLabel.textContent = t(model.fuelKey)

  const figures = document.createElement('p')
  figures.className = 'station-detail__lead-figures'
  let delta: HTMLElement | undefined
  if (!model.price) {
    const missing = document.createElement('span')
    missing.className = 'station-detail__lead-missing'
    missing.textContent = t('detail.noPrice')
    figures.appendChild(missing)
  } else {
    const priceEl = document.createElement('span')
    priceEl.className = 'station-detail__lead-price'
    const unit = document.createElement('span')
    unit.className = 'station-detail__lead-unit'
    unit.textContent = '€/l'
    priceEl.append(model.price.text, ' ', unit)

    figures.appendChild(priceEl)

    if (model.price.band) {
      lead.dataset.band = model.price.band.id
      const bandEl = document.createElement('span')
      bandEl.className = 'station-detail__band'
      bandEl.textContent = model.price.band.text
      figures.appendChild(bandEl)
    }

    if (model.price.delta !== undefined) {
      delta = document.createElement('p')
      delta.className = 'station-detail__delta'
      delta.textContent = model.price.delta
    }
  }
  if (model.distance !== undefined) {
    const distance = document.createElement('span')
    distance.className = 'station-detail__distance'
    // Said quietly under the figure: the distance is haversine, not by road.
    const note = document.createElement('span')
    note.className = 'station-detail__distance-note'
    note.textContent = t('detail.distance.straightLine')
    distance.append(model.distance, ' ', note)
    figures.appendChild(distance)
  }

  lead.append(fuelLabel, figures)
  if (delta) lead.appendChild(delta)
  return lead
}

function priceList(fuels: readonly PricedFuel[]): HTMLElement {
  const list = document.createElement('ul')
  list.className = 'station-detail__prices'
  for (const fuel of fuels) {
    const item = document.createElement('li')
    item.className = 'station-detail__price-row'

    const label = document.createElement('span')
    label.className = 'station-detail__price-label'
    label.textContent = t(fuel.i18nKey)

    const value = document.createElement('span')
    value.className = 'station-detail__price-value'
    value.textContent = fuel.text

    item.append(label, value)
    list.appendChild(item)
  }
  return list
}

// The icon names the line for the eye; the label stays for screen readers.
function factLine(className: string, glyph: Glyph, labelKey: string, text: string): HTMLElement {
  const line = document.createElement('p')
  line.className = `station-detail__fact ${className}`
  const label = document.createElement('span')
  label.className = 'visually-hidden'
  label.textContent = `${t(labelKey)}: `
  line.innerHTML = glyphSvg(glyph, 16)
  line.append(label, text)
  return line
}

// Without a context (no fuel chosen yet) there is nothing to lead with, so the
// priced fuels are listed openly instead of folded.
export function renderDetail(
  container: HTMLElement,
  station: Station,
  now: Date = new Date(),
  context?: DetailContext,
): void {
  const wrapper = document.createElement('div')
  wrapper.className = 'station-detail'

  const heading = document.createElement('h2')
  heading.className = 'station-detail__brand'
  heading.textContent = station.brand
  wrapper.appendChild(heading)

  const address = factLine('station-detail__address', 'pin', 'detail.address', addressLine(station))

  // The raw text stays visible whatever we make of it: the derived state is an
  // aid, not a replacement for what the Ministerio actually published.
  const schedule = factLine(
    'station-detail__schedule',
    'clock',
    'detail.schedule',
    readableSchedule(station.schedule),
  )
  const status = scheduleStatus(parseSchedule(station.schedule), now)
  if (status !== 'unknown') {
    const badge = document.createElement('span')
    badge.className = 'station-detail__schedule-status'
    badge.dataset.schedule = status
    badge.textContent = t(scheduleLabelKey(status)!)
    schedule.append(' ', badge)
  }

  const directions = document.createElement('a')
  directions.className = 'station-detail__directions'
  directions.href = mapsUrl(station)
  directions.target = '_blank'
  directions.rel = 'noopener noreferrer'
  directions.textContent = t('detail.directions')

  if (!context) {
    wrapper.append(directions, address, schedule)
    const priced = pricedFuels(station)
    if (priced.length > 0) wrapper.appendChild(priceList(priced))
    container.replaceChildren(wrapper)
    return
  }

  wrapper.append(renderLead(station, context), directions)
  if (context.tripActive) wrapper.appendChild(directionsNote(directions))
  wrapper.append(address, schedule)

  const others = pricedFuels(station, context.fuel)
  if (others.length > 0) {
    const details = document.createElement('details')
    details.className = 'station-detail__others'
    const summary = document.createElement('summary')
    summary.textContent = otherFuelsLabel(others.length)
    details.append(summary, priceList(others))
    wrapper.appendChild(details)
  }

  container.replaceChildren(wrapper)
}
