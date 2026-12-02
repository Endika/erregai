import {
  aheadReference,
  aheadRow,
  aheadToggleText,
  bannerWhileAhead,
  fuelAlertBody,
  fuelHitsAhead,
  gpsLine,
  hasAheadToggle,
  liveAlerts,
  nearbyAlert,
  newRadarAlert,
  radarLayerRadars,
  radarNoticeText,
  spokenAlert,
  tripStart,
  visibleAhead,
  type LiveAlertsInput,
  type RadarAlert,
} from '../src/ui/trip-logic'
import { priceReference } from '../src/core/pricing'
import { setLocale } from '../src/i18n'
import type { LatLon } from '../src/core/geo'
import type { Radar, RadarHit } from '../src/core/radars'
import type { Station } from '../src/core/station'

const POS: LatLon = { lat: 40, lon: -3 }

// A point `km` away from POS along `bearing`, flat-earth close enough at these distances.
const offset = (bearing: number, km: number): LatLon => {
  const rad = (bearing * Math.PI) / 180
  return {
    lat: POS.lat + (km * Math.cos(rad)) / 111.195,
    lon: POS.lon + (km * Math.sin(rad)) / (111.195 * Math.cos((POS.lat * Math.PI) / 180)),
  }
}

const radar = (id: string, at: LatLon, via = 'A-2'): Radar => ({
  id,
  via,
  lat: at.lat,
  lon: at.lon,
  source: 'dgt',
})

const station = (id: string, at: LatLon, price?: number, brand = id.toUpperCase()): Station => ({
  id,
  brand,
  name: brand,
  pos: at,
  address: '',
  town: '',
  schedule: '',
  prices: price === undefined ? {} : { gasoleoA: price },
})

beforeEach(() => setLocale('es'))

describe('gpsLine', () => {
  it('says the direction is pending while fixes arrive without one', () => {
    expect(gpsLine('active', undefined)).toBe('heading')
    expect(gpsLine('active', 0)).toBe('active')
    expect(gpsLine('active', 270)).toBe('active')
  })

  it('reports waiting and lost as they are, heading or not', () => {
    expect(gpsLine('waiting', undefined)).toBe('waiting')
    expect(gpsLine('lost', undefined)).toBe('lost')
    expect(gpsLine('lost', 90)).toBe('lost')
  })
})

describe('tripStart', () => {
  it('shows a running trip whatever else is wrong', () => {
    expect(tripStart(true, true, true)).toBe('running')
    expect(tripStart(true, false, false)).toBe('running')
  })

  it('blocks Start on a refused location before anything else', () => {
    expect(tripStart(false, true, true)).toBe('denied')
    expect(tripStart(false, true, false)).toBe('denied')
  })

  it('leaves only the radars without prices, and sets the trip up otherwise', () => {
    expect(tripStart(false, false, true)).toBe('radarsOnly')
    expect(tripStart(false, false, false)).toBe('setup')
  })
})

describe('radarLayerRadars', () => {
  it('draws the radars themselves, nearest first, capped at 60', () => {
    const radars = Array.from({ length: 61 }, (_, i) => radar(`r${i}`, offset(0, 0.1 + i * 0.05)))
    const drawn = radarLayerRadars(POS, 0, [...radars].reverse(), 10)
    expect(drawn).toHaveLength(60)
    expect(drawn[0]).toBe(radars[0])
    expect(drawn[59]).toBe(radars[59])
  })

  it('draws none before the direction is known', () => {
    expect(radarLayerRadars(POS, undefined, [radar('a', offset(0, 1))], 5)).toEqual([])
  })
})

describe('fuelHitsAhead', () => {
  const cfg = { fuel: 'gasoleoA', radiusKm: 10, alertDistanceKm: 3, mode: 'any' } as const
  const stations = () => [
    station('cheap', offset(0, 2), 1.2),
    station('dear', offset(40, 1), 1.8),
    station('aside', offset(50, 1), 1.0),
    station('far', offset(0, 4), 1.0),
  ]

  it('finds nothing until the direction of travel is known', () => {
    expect(fuelHitsAhead(POS, undefined, stations(), cfg)).toEqual([])
  })

  it('leaves out the stations above the average in cheap mode', () => {
    const hits = fuelHitsAhead(POS, 0, stations(), { ...cfg, mode: 'cheap' })
    expect(hits.map((h) => h.station.id)).toEqual(['cheap'])
  })
})

describe('newRadarAlert', () => {
  it('keeps where the radar is and speaks the distance with the road', () => {
    const hit: RadarHit = {
      radar: radar('dgt-1', { lat: 40.1, lon: -3.2 }, 'A-2'),
      distanceKm: 0.6,
    }
    const alert = newRadarAlert(hit)
    expect(alert.banner).toEqual({
      id: 'dgt-1',
      target: { lat: 40.1, lon: -3.2 },
      radar: hit.radar,
    })
    expect(alert.body).toBe('Radar fijo en A-2')
    expect(alert.spoken).toBe('Radar · 600 m. Radar fijo en A-2')
  })
})

describe('bannerWhileAhead', () => {
  const banner = (): RadarAlert => ({
    id: 'r1',
    target: POS,
    radar: radar('r1', POS),
  })
  const hit = (id: string): RadarHit => ({ radar: radar(id, POS), distanceKm: 1 })

  it('keeps the banner while its radar is still ahead', () => {
    const b = banner()
    expect(bannerWhileAhead(b, [hit('r0'), hit('r1')])).toBe(b)
  })

  it('drops it once the radar has been passed, and stays empty without one', () => {
    expect(bannerWhileAhead(banner(), [hit('r0')])).toBeUndefined()
    expect(bannerWhileAhead(banner(), [])).toBeUndefined()
    expect(bannerWhileAhead(undefined, [hit('r1')])).toBeUndefined()
  })
})

describe('station alerts', () => {
  const target = () => station('s1', offset(0, 1.437), 1.329, 'REPSOL')

  it('reads the nearby alert with the same key and its own label', () => {
    expect(nearbyAlert(target(), 'gasoleoA', POS)).toEqual({
      kind: 'fuel',
      id: 's1',
      brand: 'REPSOL',
      key: 'REPSOL 1,329 · 1,4 km',
      label: 'Gasolinera cerca',
    })
  })

  it('speaks key and label, and names the brand in the notification', () => {
    expect(spokenAlert({ kind: 'fuel', key: 'K', label: 'L' })).toBe('K. L')
    expect(fuelAlertBody(target())).toBe('REPSOL en tu ruta')
  })
})

describe('liveAlerts', () => {
  const near = () => station('near', offset(0, 1), 1.3, 'NEAR')
  const other = () => station('other', offset(0, 2), 1.4, 'OTHER')
  const input = (extra: Partial<LiveAlertsInput> = {}): LiveAlertsInput => ({
    pos: POS,
    radar: undefined,
    tripFuel: 'gasoleoA',
    fuel: 'gasoleoA',
    ahead: [],
    cheapestId: undefined,
    nearbyId: undefined,
    ...extra,
  })
  const kinds = (alerts: { kind: string; id?: string }[]) => alerts.map((a) => `${a.kind}:${a.id}`)

  it('has nothing before the first fix', () => {
    const radarAlert: RadarAlert = { id: 'r1', target: POS, radar: radar('r1', POS) }
    expect(liveAlerts(input({ pos: undefined, radar: radarAlert, ahead: [near()] }))).toEqual([])
  })

  it('adds the nearby station under the cheapest, once, and drops it when it is behind', () => {
    const ahead = [near(), other()]
    expect(kinds(liveAlerts(input({ ahead, cheapestId: 'near', nearbyId: 'other' })))).toEqual([
      'cheapest:near',
      'fuel:other',
    ])
    expect(kinds(liveAlerts(input({ ahead, cheapestId: 'near', nearbyId: 'near' })))).toEqual([
      'cheapest:near',
    ])
    expect(kinds(liveAlerts(input({ ahead, nearbyId: 'other' })))).toEqual(['fuel:other'])
    expect(liveAlerts(input({ ahead, nearbyId: 'gone' }))).toEqual([])
  })

  it('keeps the hazard in front of the stations', () => {
    const radarAlert: RadarAlert = { id: 'r1', target: POS, radar: radar('r1', POS) }
    const alerts = liveAlerts(input({ radar: radarAlert, ahead: [near()], cheapestId: 'near' }))
    expect(kinds(alerts)).toEqual(['radar:r1', 'cheapest:near'])
  })

  it('drops the station alerts once the fuel is no longer the one they were measured in', () => {
    const radarAlert: RadarAlert = { id: 'r1', target: POS, radar: radar('r1', POS) }
    const alerts = liveAlerts(
      input({ radar: radarAlert, ahead: [near()], cheapestId: 'near', tripFuel: 'gasolina95' }),
    )
    expect(kinds(alerts)).toEqual(['radar:r1'])
    expect(liveAlerts(input({ ahead: [near()], cheapestId: 'near', tripFuel: undefined }))).toEqual(
      [],
    )
  })
})

describe('the list ahead', () => {
  const stations = () =>
    ['a', 'b', 'c', 'd'].map((id, i) => station(id, offset(0, 1 + i), 1.3 + i / 10))

  it('shows the best three, or all of them once opened', () => {
    expect(visibleAhead(stations(), false).map((s) => s.id)).toEqual(['a', 'b', 'c'])
    expect(visibleAhead(stations(), true).map((s) => s.id)).toEqual(['a', 'b', 'c', 'd'])
  })

  it('offers the toggle only past three stations', () => {
    expect(hasAheadToggle(stations())).toBe(true)
    expect(hasAheadToggle(stations().slice(0, 3))).toBe(false)
  })

  it('says how many there are, or offers fewer', () => {
    expect(aheadToggleText(false, 7)).toBe('Ver todas (7)')
    expect(aheadToggleText(true, 7)).toBe('Ver menos')
  })
})

describe('aheadReference', () => {
  const stations = () => [
    station('a', offset(0, 1), 1.2),
    station('b', offset(0, 2), 1.3),
    station('c', offset(0, 3), 1.4),
    station('far', offset(0, 90), 3),
  ]

  it('uses the reference the screen was given', () => {
    const given = priceReference(stations(), 'gasoleoA')
    expect(aheadReference(given, [], 'gasoleoA', POS, 10)).toBe(given)
  })

  it('works out the radius reference around the car, not around the stations ahead', () => {
    expect(aheadReference(undefined, stations(), 'gasoleoA', POS, 10)).toEqual(
      priceReference(stations().slice(0, 3), 'gasoleoA'),
    )
  })
})

describe('aheadRow', () => {
  const stations = () => [
    station('a', offset(0, 1), 1.2),
    station('b', offset(0, 2), 1.3),
    station('c', offset(0, 3), 1.4),
  ]

  it('marks the best and the selected row and bands the price like the list', () => {
    const list = stations()
    const reference = priceReference(list, 'gasoleoA')
    const row = aheadRow(list[0], 'gasoleoA', POS, reference, 'a', 'b')
    expect(row).toEqual({
      best: true,
      selected: false,
      distance: '1,0 km',
      price: {
        text: '1,200',
        unit: true,
        band: 'cheap',
        title: 'Barata',
        ariaLabel: '1,200 €/l, barata',
      },
    })
    expect(aheadRow(list[1], 'gasoleoA', POS, reference, 'a', 'b')).toMatchObject({
      best: false,
      selected: true,
    })
  })
})

describe('radarNoticeText', () => {
  it('says what the radars cover and dates the dataset in the reader locale', () => {
    expect(radarNoticeText('2026-03-01')).toBe(
      'Radares oficiales fijos y algunos de tramo; sin radares móviles. Datos actualizados el 1 de marzo de 2026.',
    )
  })
})
