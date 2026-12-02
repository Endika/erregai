import type { BestChoice } from '../core/best-choice'
import type { FuelId } from '../core/fuels'
import type { PriceReference } from '../core/pricing'
import type { Station } from '../core/station'
import { t } from '../i18n'
import { answerCardModel } from './answer-card-logic'
import { mapsUrl } from './detail'

export interface AnswerCardOptions {
  fuel: FuelId
  // The radius reference the rows band against, so the card never disagrees.
  reference?: PriceReference
  tankLitres: number
  onSelect: (s: Station) => void
}

function span(className: string, text?: string): HTMLSpanElement {
  const el = document.createElement('span')
  el.className = className
  if (text !== undefined) el.textContent = text
  return el
}

// A link cannot sit inside a button, so the tappable body and the directions
// are siblings under one named region.
export function renderAnswerCard(
  choice: BestChoice,
  { fuel, reference, tankLitres, onSelect }: AnswerCardOptions,
): HTMLElement {
  const { station } = choice
  const model = answerCardModel(choice, fuel, reference, tankLitres)
  const card = document.createElement('section')
  card.className = 'answer-card'
  card.setAttribute('aria-label', model.ariaLabel)

  const status = span('answer-card__status', model.statusText)
  status.dataset.schedule = model.schedule
  const head = span('answer-card__head')
  head.append(span('answer-card__brand', model.brand), status)

  const figures = span('answer-card__figures')
  const priceEl = span('answer-card__price', `${model.price} `)
  priceEl.appendChild(span('answer-card__unit', '€/l'))
  figures.appendChild(priceEl)
  if (model.band) {
    figures.dataset.band = model.band.id
    figures.appendChild(span('answer-card__band', model.band.text))
  }
  const distance = span('answer-card__distance', `${model.distance} `)
  distance.appendChild(span('answer-card__distance-note', t('detail.distance.straightLine')))
  figures.appendChild(distance)

  const body = document.createElement('button')
  body.type = 'button'
  body.className = 'answer-card__body'
  body.append(head, figures, span('answer-card__saving', model.saving))
  body.addEventListener('click', () => onSelect(station))

  const directions = document.createElement('a')
  directions.className = 'answer-card__directions'
  directions.href = mapsUrl(station)
  directions.target = '_blank'
  directions.rel = 'noopener noreferrer'
  directions.textContent = t('detail.directions')

  card.append(body, directions)
  return card
}
