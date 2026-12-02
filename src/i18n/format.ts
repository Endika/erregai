import type { PriceBand } from '../core/pricing'
import { getLocale, intlLocale, t, type Locale } from '.'

const numberFormats = new Map<string, Intl.NumberFormat>()

// Chromium on Linux and some WebViews ship ICU without Basque or Galician, and
// Intl then formats them silently in English. Spanish shares their separators.
const FALLBACK = 'es'

function hasIntlData(ctor: { supportedLocalesOf(tag: string): string[] }, locale: Locale) {
  return ctor.supportedLocalesOf(intlLocale(locale)).length > 0
}

function numberFormat(locale: Locale, opts: Intl.NumberFormatOptions) {
  const id = `${locale}|${JSON.stringify(opts)}`
  let f = numberFormats.get(id)
  // Stryker disable next-line ConditionalExpression: the map only memoises the formatter, the output is the same
  if (!f) {
    f = new Intl.NumberFormat([intlLocale(locale), FALLBACK], opts)
    // Stryker disable next-line CallExpression: the map only memoises the formatter, the output is the same
    numberFormats.set(id, f)
  }
  return f
}

// Without data for the locale, a numeric day-first date reads right in any
// language spoken in Spain, where month names in another language would not.
function dateFormat(
  locale: Locale,
  opts: Intl.DateTimeFormatOptions,
  numeric: Intl.DateTimeFormatOptions,
) {
  return hasIntlData(Intl.DateTimeFormat, locale)
    ? new Intl.DateTimeFormat(intlLocale(locale), opts)
    : new Intl.DateTimeFormat(FALLBACK, numeric)
}

export function formatPrice(price: number, locale: Locale = getLocale()): string {
  return numberFormat(locale, {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  }).format(price)
}

export function formatKm(km: number, locale: Locale = getLocale()): string {
  const n = numberFormat(locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })
  return `${n.format(km)} km`
}

// A kilometre point is a road label, not a quantity: never "1.106,2".
export function formatPk(km: number, locale: Locale = getLocale()): string {
  return numberFormat(locale, { maximumFractionDigits: 1, useGrouping: false }).format(km)
}

// Ten-metre steps: a distance redrawn on every GPS fix would otherwise flicker
// through every metre.
export function formatDistance(km: number, locale: Locale = getLocale()): string {
  const m = Math.round(km * 100) * 10
  if (m >= 1000) return formatKm(km, locale)
  return `${formatNumber(m, locale)} m`
}

// Whole percent with the locale's own spacing and sign order: "70 %", "% 70".
export function formatPercent(fraction: number, locale: Locale = getLocale()): string {
  return numberFormat(locale, { style: 'percent', maximumFractionDigits: 0 }).format(fraction)
}

export function formatEuros(amount: number, locale: Locale = getLocale()): string {
  return numberFormat(locale, { style: 'currency', currency: 'EUR' }).format(amount)
}

export function formatNumber(n: number, locale: Locale = getLocale()): string {
  return numberFormat(locale, {}).format(n)
}

const NUMERIC_DATE: Intl.DateTimeFormatOptions = {
  day: 'numeric',
  month: 'numeric',
  year: 'numeric',
}

export function hasRelativeTimeData(locale: Locale): boolean {
  return hasIntlData(Intl.RelativeTimeFormat, locale)
}

// A calendar date ('2026-10-01'), read as local so it never shifts a day.
export function formatDate(isoDate: string, locale: Locale = getLocale()): string {
  const [y, m, d] = isoDate.split('-').map(Number)
  return dateFormat(locale, { dateStyle: 'long' }, NUMERIC_DATE).format(new Date(y, m - 1, d))
}

export function formatDateTime(at: number, locale: Locale = getLocale()): string {
  return dateFormat(
    locale,
    { dateStyle: 'medium', timeStyle: 'short' },
    { ...NUMERIC_DATE, hour: '2-digit', minute: '2-digit' },
  ).format(at)
}

// What a screen reader hears for a price pill: the price first, the band after.
export function priceWithBand(
  price: number,
  band: PriceBand,
  locale: Locale = getLocale(),
): string {
  return t('price.withBand', locale)
    .replace('{price}', formatPrice(price, locale))
    .replace('{band}', t(`band.${band}`, locale).toLocaleLowerCase(intlLocale(locale)))
}

function signedDelta(cents: number, locale: Locale): string {
  // Stryker disable next-line EqualityOperator: callers return before zero, so < and <= agree
  const sign = cents < 0 ? '\u2212' : '+'
  return `${sign}${formatNumber(Math.abs(cents), locale)}`
}

// A true minus, not a hyphen, and no signed zero: "on the average" instead.
export function averageDelta(cents: number, locale: Locale = getLocale()): string {
  if (cents === 0) return t('detail.atAverage', locale)
  return t('detail.vsAverage', locale).replace('{delta}', signedDelta(cents, locale))
}

// The row's short form: "−20 cént.", "+5 cént.", "en la media".
export function rowAverageDelta(cents: number, locale: Locale = getLocale()): string {
  if (cents === 0) return t('list.atAverage', locale)
  return t('list.vsAverage', locale).replace('{delta}', signedDelta(cents, locale))
}

// Spelled out for a screen reader, which would read "cént." as a stray word.
// Every app locale has one plural form at exactly 1 and another for the rest.
export function spokenAverageDelta(cents: number, locale: Locale = getLocale()): string {
  if (cents === 0) return t('list.atAverage', locale)
  // Stryker disable next-line EqualityOperator: zero returned above, so < and <= agree
  const side = cents < 0 ? 'below' : 'above'
  const n = Math.abs(cents)
  return t(`price.${side}.${n === 1 ? 'one' : 'other'}`, locale).replace(
    '{n}',
    formatNumber(n, locale),
  )
}

export function priceWithBandAndDelta(
  price: number,
  band: PriceBand,
  cents: number,
  locale: Locale = getLocale(),
): string {
  return t('price.withBandDelta', locale)
    .replace('{price}', formatPrice(price, locale))
    .replace('{band}', t(`band.${band}`, locale).toLocaleLowerCase(intlLocale(locale)))
    .replace('{delta}', spokenAverageDelta(cents, locale))
}
