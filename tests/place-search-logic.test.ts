import { placeStripText, searchPlaceList } from '../src/ui/place-search-logic'
import { setLocale } from '../src/i18n'
import type { Place } from '../src/core/places'

const places = (): Place[] => [
  { name: 'Donostia', province: 'Gipuzkoa', pos: { lat: 43, lon: -2 }, stations: 16 },
  { name: 'Bilbao', province: 'Bizkaia', pos: { lat: 43.2, lon: -2.9 }, stations: 30 },
]

beforeEach(() => setLocale('es'))

describe('searchPlaceList', () => {
  it('finds places by a trimmed query and says nothing', () => {
    const { hits, status } = searchPlaceList('  bilb ', places())
    expect(hits.map((p) => p.name)).toEqual(['Bilbao'])
    expect(status).toBe('')
  })

  it('names the query when two letters or more find nothing in a loaded list', () => {
    expect(searchPlaceList('  zz ', places()).status).toBe(
      'Ningún municipio con gasolinera coincide con «zz»',
    )
  })

  it('stays quiet for a single letter, before the list loads, and with no query', () => {
    expect(searchPlaceList('z', places()).status).toBe('')
    expect(searchPlaceList('zz', []).status).toBe('')
    expect(searchPlaceList('', places()).status).toBe('')
  })
})

describe('placeStripText', () => {
  it('splits the sentence around the place', () => {
    expect(placeStripText()).toEqual({ before: 'Ubicación: ', after: ' (elegida a mano)' })
  })
})
