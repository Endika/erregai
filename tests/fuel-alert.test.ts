import { cheapAhead } from '../src/core/fuel-alert'
import { haversineKm } from '../src/core/geo'
import type { Station } from '../src/core/station'

const st = (id: string, lat: number, price: number): Station => ({
  id,
  brand: 'X',
  name: 'X',
  pos: { lat, lon: 0 },
  address: '',
  town: '',
  schedule: '',
  prices: { gasoleoA: price },
})

const pos = { lat: 40, lon: 0 }
const headingNorth = 0
const base = { fuel: 'gasoleoA' as const, radiusKm: 50, corridorDeg: 45, alertDistanceKm: 20 }

describe('cheapAhead', () => {
  // All four non-far stations are within radiusKm, so the nearby average is
  // (1.0 + 1.2 + 2.0 + 1.0) / 4 = 1.3; 'expensive' (2.0) sits above it.
  const cheap = st('cheap', 40.05, 1.0) // ~5.6 km ahead, below average
  const mid = st('mid', 40.1, 1.2) // ~11 km ahead, below average
  const expensive = st('expensive', 40.03, 2.0) // ~3.3 km ahead, above average
  const behind = st('behind', 39.95, 1.0) // south, cheap but behind
  const farAway = st('far', 40.5, 1.0) // ~56 km ahead, beyond alertDistance
  const all = [cheap, mid, expensive, behind, farAway]

  it('cheap mode: keeps within-distance ahead stations at or below nearby average, sorted by distance', () => {
    const hits = cheapAhead(pos, headingNorth, all, { ...base, mode: 'cheap' })
    expect(hits.map((h) => h.station.id)).toEqual(['cheap', 'mid'])
  })

  it('cheap mode: excludes an above-average (expensive) station', () => {
    const hits = cheapAhead(pos, headingNorth, all, { ...base, mode: 'cheap' })
    expect(hits.map((h) => h.station.id)).not.toContain('expensive')
  })

  it('cheap mode: excludes a station behind the heading', () => {
    const hits = cheapAhead(pos, headingNorth, all, { ...base, mode: 'cheap' })
    expect(hits.map((h) => h.station.id)).not.toContain('behind')
  })

  it('cheap mode: excludes a station beyond the alert distance', () => {
    const hits = cheapAhead(pos, headingNorth, all, { ...base, mode: 'cheap' })
    expect(hits.map((h) => h.station.id)).not.toContain('far')
  })

  it('any mode: includes the above-average station too, still sorted by distance', () => {
    const hits = cheapAhead(pos, headingNorth, all, { ...base, mode: 'any' })
    expect(hits.map((h) => h.station.id)).toEqual(['expensive', 'cheap', 'mid'])
  })

  it('ignores a station with no price for the fuel, even in any mode', () => {
    const unpriced: Station = { ...st('unpriced', 40.02, 1.0), prices: {} }
    const hits = cheapAhead(pos, headingNorth, [unpriced, cheap], { ...base, mode: 'any' })
    expect(hits.map((h) => h.station.id)).toEqual(['cheap'])
  })

  it('does not look at the heading when there is none', () => {
    const hits = cheapAhead(pos, undefined, all, { ...base, mode: 'cheap' })
    expect(hits.map((h) => h.station.id)).toEqual(['cheap', 'behind', 'mid'])
  })

  it('averages the stations up to and including the radius, and no farther', () => {
    const a = st('a', 40.05, 1.0)
    const b = st('b', 40.07, 1.4)
    const edge = st('edge', 40.1, 2.0)
    const beyond = st('beyond', 40.15, 9.0)
    const radiusKm = haversineKm(pos, edge.pos)
    const hits = cheapAhead(pos, headingNorth, [a, b, edge, beyond], {
      ...base,
      mode: 'cheap',
      radiusKm,
    })
    expect(hits.map((h) => h.station.id)).toEqual(['a', 'b'])
  })

  it('alerts everything in range when no station is near enough to give an average', () => {
    const hits = cheapAhead(pos, headingNorth, [expensive], { ...base, mode: 'cheap', radiusKm: 1 })
    expect(hits.map((h) => h.station.id)).toEqual(['expensive'])
  })

  it('keeps a station exactly at the alert distance', () => {
    const edgeKm = haversineKm(pos, cheap.pos)
    const hits = cheapAhead(pos, headingNorth, [cheap], {
      ...base,
      mode: 'any',
      alertDistanceKm: edgeKm,
    })
    expect(hits).toHaveLength(1)
  })
})
