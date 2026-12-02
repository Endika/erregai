import {
  addressLine,
  detailLead,
  mapsHref,
  otherFuelsLabel,
  pricedFuels,
} from '../src/ui/detail-logic'
import { priceReference } from '../src/core/pricing'
import { setLocale } from '../src/i18n'
import type { FuelId } from '../src/core/fuels'
import type { Station } from '../src/core/station'

const station = (id: string, prices: Station['prices'], lat = 43.263): Station => ({
  id,
  brand: 'REPSOL',
  name: 'REPSOL',
  pos: { lat, lon: -2.935 },
  address: 'POLIGONO GRANADA, S/N',
  town: 'Ortuella',
  schedule: 'L-D: 24H',
  prices,
})

const origin = { lat: 43.263, lon: -2.935 }
const ANDROID = 'Mozilla/5.0 (Linux; Android 14)'
const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)'

const fixture = () => {
  const target = station('a', { gasoleoA: 1.4, gasolina95: 1.6, glp: 0.9 }, 43.272)
  const nearby = [
    target,
    station('b', { gasoleoA: 1.5 }),
    station('c', { gasoleoA: 1.6 }),
    station('d', { gasoleoA: 1.7 }),
  ]
  return { target, nearby, reference: priceReference(nearby, 'gasoleoA') }
}

beforeEach(() => setLocale('es'))

describe('mapsHref', () => {
  it('opens Apple Maps on every iOS device, with the brand encoded', () => {
    const s = { ...station('a', {}), brand: 'BP & Co' }
    expect(mapsHref(s, IPHONE)).toBe('https://maps.apple.com/?ll=43.263,-2.935&q=BP%20%26%20Co')
    for (const device of ['iPad', 'iPod']) {
      expect(mapsHref(s, `Mozilla/5.0 (${device}; CPU OS 17_0)`)).toMatch(/^https:\/\/maps\.apple/)
    }
  })

  it('hands everything else to the geo: chooser', () => {
    const s = { ...station('a', {}), brand: 'BP & Co' }
    expect(mapsHref(s, ANDROID)).toBe('geo:43.263,-2.935?q=43.263,-2.935(BP%20%26%20Co)')
  })
})

describe('addressLine', () => {
  it('reads the address in readable case followed by the town', () => {
    expect(addressLine(station('a', {}))).toBe('Poligono Granada, S/N, Ortuella')
  })
})

describe('pricedFuels', () => {
  it('lists only the fuels sold, in catalogue order, with their price', () => {
    const { target } = fixture()
    expect(pricedFuels(target)).toEqual([
      { id: 'gasoleoA', i18nKey: 'fuel.gasoleoA', text: '1,400' },
      { id: 'gasolina95', i18nKey: 'fuel.gasolina95', text: '1,600' },
      { id: 'glp', i18nKey: 'fuel.glp', text: '0,900' },
    ])
  })

  it('leaves out the fuel the card leads with', () => {
    const { target } = fixture()
    expect(pricedFuels(target, 'gasoleoA').map((f) => f.id)).toEqual(['gasolina95', 'glp'])
    expect(pricedFuels(station('b', { gasoleoA: 1.5 }), 'gasoleoA')).toEqual([])
  })
})

describe('otherFuelsLabel', () => {
  it('counts the folded fuels', () => {
    expect(otherFuelsLabel(2)).toBe('Otros combustibles (2)')
  })
})

describe('detailLead', () => {
  it('leads with the selected fuel price, its band and the distance', () => {
    const { target, reference } = fixture()
    expect(detailLead(target, 'gasoleoA', origin, reference)).toEqual({
      fuelKey: 'fuel.gasoleoA',
      price: {
        text: '1,400',
        band: { id: 'cheap', text: 'Barata' },
        delta: '−15 cént. frente a la media',
      },
      distance: '1,0 km',
    })
  })

  it('says how far the price sits above the reference average', () => {
    const { reference } = fixture()
    const dear = station('d', { gasoleoA: 1.7 })
    expect(detailLead(dear, 'gasoleoA', undefined, reference).price?.delta).toBe(
      '+15 cént. frente a la media',
    )
  })

  it('hides the comparison when fewer than three prices make the average', () => {
    const { target, nearby } = fixture()
    const thin = priceReference(nearby.slice(0, 2), 'gasoleoA')
    const { price } = detailLead(target, 'gasoleoA', origin, thin)
    expect(price?.band?.text).toBe('Barata')
    expect(price?.delta).toBeUndefined()
  })

  it('claims no band when there is nothing to compare against', () => {
    const { target } = fixture()
    const { price } = detailLead(target, 'gasoleoA', origin, undefined)
    expect(price?.band).toBeUndefined()
    expect(price?.delta).toBeUndefined()
  })

  it('has no price when the station does not sell the selected fuel', () => {
    const { reference } = fixture()
    const lead = detailLead(station('e', { gasolina95: 1.6 }), 'gasoleoA', origin, reference)
    expect(lead.price).toBeUndefined()
    expect(lead.fuelKey).toBe('fuel.gasoleoA')
  })

  it('has no distance without an origin', () => {
    const { target } = fixture()
    expect(detailLead(target, 'gasoleoA', undefined, undefined).distance).toBeUndefined()
  })

  it('falls back to the raw id for a fuel the catalogue does not know', () => {
    const { target } = fixture()
    expect(detailLead(target, 'nope' as FuelId, undefined, undefined).fuelKey).toBe('nope')
  })
})
