import { radarAlertLabel, viaParts, whereText } from '../src/ui/radar-list-logic'
import { setLocale, t } from '../src/i18n'
import type { Radar, RadarHit } from '../src/core/radars'

const origin = { lat: 43, lon: -3 }

const radarAt = (lat: number, lon: number, extra: Partial<Radar> = {}): Radar => ({
  id: 'x',
  via: 'A-8',
  lat,
  lon,
  source: 'euskadi',
  ...extra,
})

const hitAt = (lat: number, lon: number, distanceKm: number): RadarHit => ({
  radar: radarAt(lat, lon),
  distanceKm,
})

beforeEach(() => setLocale('es'))

describe('whereText', () => {
  it('shows metres under a kilometre and kilometres from there on', () => {
    expect(whereText(hitAt(0, 0, 0.42), undefined)).toBe('420 m')
    expect(whereText(hitAt(0, 0, 1.26), undefined)).toBe('1,3 km')
  })

  it('names all eight points, and north again just west of it', () => {
    const d = 0.02
    const dLon = d / Math.cos((43 * Math.PI) / 180)
    const points: [string, number, number][] = [
      ['norte', d, 0],
      ['noreste', d, dLon],
      ['este', 0, dLon],
      ['sureste', -d, dLon],
      ['sur', -d, 0],
      ['suroeste', -d, -dLon],
      ['oeste', 0, -dLon],
      ['noroeste', d, -dLon],
      ['norte', d, -0.0005],
    ]
    const said = points.map(([, dLat, dl]) => whereText(hitAt(43 + dLat, -3 + dl, 1), origin))
    expect(said).toEqual(points.map(([name]) => `1,0 km al ${name}`))
  })
})

describe('viaParts', () => {
  it('is the bare road without a PK, whatever the direction', () => {
    expect(viaParts(radarAt(0, 0, { dir: 'Bilbao' }))).toEqual({ road: 'A-8' })
  })

  it('reads road, PK and direction', () => {
    expect(viaParts(radarAt(0, 0, { pk: 112, dir: 'Bilbao' }))).toEqual({
      road: 'A-8',
      pk: { text: 'PK 112', dir: 'sentido Bilbao' },
    })
  })

  it('names the direction along the PK in the reader language too', () => {
    setLocale('eu')
    const dir = (d: string) => viaParts(radarAt(0, 0, { pk: 3.97, dir: d })).pk?.dir
    expect(dir('creciente')).toBe(t('radar.dir.creciente'))
    expect(dir('decreciente')).toBe(t('radar.dir.decreciente'))
    expect(t('radar.dir.creciente')).not.toBe(t('radar.dir.to').replace('{place}', 'creciente'))
  })

  it('writes the PK with at most one decimal and no thousands separator', () => {
    expect(viaParts(radarAt(0, 0, { pk: 1106.18 })).pk?.text).toBe('PK 1106,2')
    setLocale('en')
    expect(viaParts(radarAt(0, 0, { pk: 1106.18 })).pk?.text).toBe('km 1106.2')
  })
})

describe('radarAlertLabel', () => {
  it('adds the speed limit when the source publishes one', () => {
    expect(radarAlertLabel(radarAt(0, 0, { via: 'A-2', limit: 120 }))).toBe(
      'Radar fijo en A-2 · 120 km/h',
    )
  })

  it('keeps the plain label without one', () => {
    expect(radarAlertLabel(radarAt(0, 0, { via: 'A-2' }))).toBe('Radar fijo en A-2')
  })
})
