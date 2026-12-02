import { answerCardModel } from '../src/ui/answer-card-logic'
import type { BestChoice } from '../src/core/best-choice'
import { priceReference } from '../src/core/pricing'
import { setLocale } from '../src/i18n'
import type { Station } from '../src/core/station'

const station = (id: string, price: number): Station => ({
  id,
  brand: 'REPSOL',
  name: 'REPSOL',
  pos: { lat: 43, lon: -3 },
  address: '',
  town: 'Bilbao',
  schedule: 'L-D: 24H',
  prices: { gasoleoA: price },
})

const choice = (extra: Partial<BestChoice> = {}): BestChoice => ({
  station: station('r', 1.289),
  price: 1.289,
  distanceKm: 1.5,
  kind: 'saving',
  saving: 4.42,
  closingSoon: false,
  ...extra,
})

const model = (c: BestChoice, tank = 50, withReference = true) => {
  const stations = [c.station, station('a', 1.4), station('b', 1.5), station('c', 1.6)]
  return answerCardModel(
    c,
    'gasoleoA',
    withReference ? priceReference(stations, 'gasoleoA') : undefined,
    tank,
  )
}

beforeEach(() => setLocale('es'))

describe('answerCardModel', () => {
  it('names the station, its price and the saving, with the figures spelled out', () => {
    expect(model(choice())).toEqual({
      ariaLabel: 'Mejor opción: REPSOL, 1,289 €/l, te ahorras 4,42 €',
      brand: 'REPSOL',
      statusText: 'Abierta ahora',
      schedule: 'open',
      price: '1,289',
      band: { id: 'cheap', text: 'Barata' },
      distance: '1,5 km',
      saving: 'Te ahorras 4,42 € en 50 l',
    })
  })

  it('prices the saving on the tank it is given', () => {
    expect(model(choice({ saving: 2.62 }), 30).saving).toBe('Te ahorras 2,62 € en 30 l')
  })

  it('has no band without a reference', () => {
    expect(model(choice(), 50, false).band).toBeUndefined()
  })

  it('says the nearest is already a good choice when nothing beats it', () => {
    const nearest = model(choice({ kind: 'nearest', saving: undefined }))
    expect(nearest.saving).toBe('La más cercana ya es buena opción')
    expect(nearest.ariaLabel).toBe('Mejor opción: REPSOL, 1,289 €/l')
  })

  it('gives no saving figure for the only open station', () => {
    const only = model(choice({ kind: 'only', saving: undefined }))
    expect(only.saving).toBe('La única abierta en tu radio')
    expect(only.ariaLabel).toBe('Mejor opción: REPSOL, 1,289 €/l')
  })

  it('warns when the answer closes soon instead of calling it open', () => {
    const closing = model(choice({ closingSoon: true }))
    expect(closing.statusText).toBe('Cierra pronto')
    expect(closing.schedule).toBe('closing-soon')
  })

  it('formats the saving for the active locale', () => {
    setLocale('en')
    expect(model(choice()).saving).toBe('You save €4.42 on 50 l')
  })
})
