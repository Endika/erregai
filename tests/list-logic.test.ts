import { stationRow } from '../src/ui/list-logic'
import { priceReference } from '../src/core/pricing'
import { setLocale } from '../src/i18n'
import type { Station } from '../src/core/station'

const origin = { lat: 40, lon: -3 }
const lateWednesday = new Date(2026, 0, 7, 23, 0)

const station = (id: string, price: number | undefined, schedule = ''): Station => ({
  id,
  brand: 'REPSOL',
  name: 'REPSOL',
  pos: { lat: 40, lon: -3 },
  address: '',
  town: 'Madrid',
  schedule,
  prices: price === undefined ? {} : { gasoleoA: price },
})

const rows = (prices: number[]) => {
  const stations = prices.map((p, i) => station(String(i), p))
  const reference = priceReference(stations, 'gasoleoA')
  return stations.map((s) => stationRow(s, 'gasoleoA', origin, reference, lateWednesday))
}

const badge = (schedule: string) =>
  stationRow(station('a', 1.5, schedule), 'gasoleoA', origin, undefined, lateWednesday).badge

beforeEach(() => setLocale('es'))

describe('stationRow price and distance', () => {
  it('formats prices and distances for the active locale', () => {
    const far = { ...station('1', 1.739), pos: { lat: 40.0112, lon: -3 } }
    const row = () => stationRow(far, 'gasoleoA', origin, undefined, lateWednesday)
    setLocale('en')
    expect([row().price.text, row().distance]).toEqual(['1.739', '1.2 km'])
    setLocale('eu')
    expect([row().price.text, row().distance]).toEqual(['1,739', '1,2 km'])
  })

  it('voices the price followed by its band, not the band alone', () => {
    const [cheap] = rows([1.739, 1.9])
    expect(cheap.price).toMatchObject({
      band: 'cheap',
      ariaLabel: '1,739 €/l, barata',
      title: 'Barata',
    })
  })

  it('draws a dash and no unit for a station without the fuel', () => {
    const reference = priceReference(
      [station('a', 1.2), station('b', 1.3), station('c', 1.4)],
      'gasoleoA',
    )
    const row = stationRow(station('1', undefined), 'gasoleoA', origin, reference, lateWednesday)
    expect(row.price).toEqual({ text: '—', unit: false })
    expect(row.delta).toBeUndefined()
  })
})

describe('stationRow delta against the radius average', () => {
  it('says in words how far each price sits from the average', () => {
    expect(rows([1.2, 1.4, 1.6]).map((r) => r.delta)).toEqual([
      '−20 cént.',
      'en la media',
      '+20 cént.',
    ])
  })

  it('adds the delta to what the price pill voices', () => {
    const all = rows([1.2, 1.3, 1.4, 1.5, 1.5, 1.5])
    expect([all[0], all[2], all[5]].map((r) => r.price.ariaLabel)).toEqual([
      '1,200 €/l, barata, 20 céntimos por debajo de la media',
      '1,400 €/l, media, en la media',
      '1,500 €/l, cara, 10 céntimos por encima de la media',
    ])
  })

  it('uses the singular for one céntimo', () => {
    expect(rows([1.39, 1.4, 1.41])[0].price.ariaLabel).toBe(
      '1,390 €/l, barata, 1 céntimo por debajo de la media',
    )
    setLocale('en')
    const [first] = rows([1.39, 1.4, 1.45])
    expect(first.delta).toBe('−2 ct')
    expect(first.price.ariaLabel).toBe('1.390 €/l, cheap, 2 cents below the average')
  })

  it('stays out when too few prices make an average meaningless', () => {
    expect(rows([1.2, 1.6]).map((r) => r.delta)).toEqual([undefined, undefined])
  })
})

describe('stationRow schedule badge', () => {
  it('badges a closed station and leaves a 24 h one bare', () => {
    expect(badge('L-D: 06:00-22:00')).toEqual({ status: 'closed', key: 'schedule.closed' })
    expect(badge('L-D: 24H')).toBeUndefined()
  })

  it('badges a station about to close', () => {
    expect(badge('L-D: 06:00-23:30')).toEqual({
      status: 'closing-soon',
      key: 'schedule.closingSoon',
    })
  })

  it('says nothing when the schedule cannot be understood', () => {
    expect(badge('cuando el dueno quiera')).toBeUndefined()
    expect(badge('')).toBeUndefined()
  })

  it('says nothing for the single-day 24H data-entry case', () => {
    expect(badge('L: 24H')).toBeUndefined()
  })
})
