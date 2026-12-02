import type { PriceBand } from '../core/pricing'
import { t } from '../i18n'
import { formatPrice, priceWithBand, priceWithBandAndDelta } from '../i18n/format'

export interface PriceCell {
  text: string
  // The aria-label already says "€/l", so the visible unit is drawn but kept silent.
  unit: boolean
  band?: PriceBand
  title?: string
  ariaLabel?: string
}

// The price pill of a row: the figure, and the band that has to be said in words as well as colour.
export function priceCell(
  price: number | undefined,
  band: PriceBand | undefined,
  cents?: number,
): PriceCell {
  if (price === undefined) return { text: '—', unit: false }
  const cell: PriceCell = { text: formatPrice(price), unit: true }
  if (!band) return cell
  const ariaLabel =
    cents !== undefined ? priceWithBandAndDelta(price, band, cents) : priceWithBand(price, band)
  return { ...cell, band, title: t(`band.${band}`), ariaLabel }
}
