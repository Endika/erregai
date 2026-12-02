import type { BestChoice } from '../core/best-choice'
import type { FuelId } from '../core/fuels'
import { stationBand, type PriceBand, type PriceReference } from '../core/pricing'
import { t } from '../i18n'
import { formatEuros, formatKm, formatNumber, formatPrice } from '../i18n/format'

export interface AnswerCardModel {
  ariaLabel: string
  brand: string
  statusText: string
  schedule: 'closing-soon' | 'open'
  price: string
  band?: { id: PriceBand; text: string }
  distance: string
  saving: string
}

function savingLine(choice: BestChoice, tankLitres: number): string {
  if (choice.kind === 'nearest') return t('answer.nearest')
  if (choice.kind === 'only') return t('answer.only')
  return t('answer.saving')
    .replace('{amount}', formatEuros(choice.saving ?? 0))
    .replace('{litres}', formatNumber(tankLitres))
}

function ariaLabel(choice: BestChoice): string {
  return t(choice.kind === 'saving' ? 'answer.label.saving' : 'answer.label')
    .replace('{brand}', choice.station.brand)
    .replace('{price}', formatPrice(choice.price))
    .replace('{amount}', formatEuros(choice.saving ?? 0))
}

export function answerCardModel(
  choice: BestChoice,
  fuel: FuelId,
  reference: PriceReference | undefined,
  tankLitres: number,
): AnswerCardModel {
  const band = stationBand(choice.station, fuel, reference)
  const schedule = choice.closingSoon ? 'closing-soon' : 'open'
  return {
    ariaLabel: ariaLabel(choice),
    brand: choice.station.brand,
    statusText: t(choice.closingSoon ? 'schedule.closingSoon' : 'answer.open'),
    schedule,
    price: formatPrice(choice.price),
    band: band && { id: band, text: t(`band.${band}`) },
    distance: formatKm(choice.distanceKm),
    saving: savingLine(choice, tankLitres),
  }
}
