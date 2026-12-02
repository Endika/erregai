import { priceCell } from '../src/ui/price-cell'
import { setLocale } from '../src/i18n'

beforeEach(() => setLocale('es'))

describe('priceCell', () => {
  it('draws a dash without unit or band when there is no price', () => {
    expect(priceCell(undefined, 'cheap', 5)).toEqual({ text: '—', unit: false })
  })

  it('shows the price and its unit, and claims no band without one', () => {
    expect(priceCell(1.739, undefined, 5)).toEqual({ text: '1,739', unit: true })
  })

  it('voices the price followed by its band', () => {
    expect(priceCell(1.739, 'mid')).toEqual({
      text: '1,739',
      unit: true,
      band: 'mid',
      title: 'Media',
      ariaLabel: '1,739 €/l, media',
    })
  })

  it('adds the distance to the average when it is known, zero included', () => {
    expect(priceCell(1.739, 'mid', -3).ariaLabel).toBe(
      '1,739 €/l, media, 3 céntimos por debajo de la media',
    )
    expect(priceCell(1.739, 'mid', 0).ariaLabel).toBe('1,739 €/l, media, en la media')
  })
})
