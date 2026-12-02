import { vi } from 'vitest'

const box = (id: string, minLat: number, maxLat: number, minLon: number, maxLon: number) => ({
  id,
  name: id,
  minLat,
  maxLat,
  minLon,
  maxLon,
  cLat: (minLat + maxLat) / 2,
  cLon: (minLon + maxLon) / 2,
})

// "A" is wide, so a decoy whose centroid sits just outside each of its edges is
// always nearer than A's own centroid: only the box test can pick A there.
vi.mock('../src/core/provinces.data', () => ({
  PROVINCE_BBOX: [
    box('south', -2, -1, 4, 6),
    box('A', 0, 10, 0, 10),
    box('north', 11, 12, 4, 6),
    box('west', 4, 6, -2, -1),
    box('east', 4, 6, 11, 12),
    box('ovl', 2, 4, 3, 6),
    box('line0', 50, 51, 0, 1),
    box('line1', 50, 51, 1, 2),
    box('line3', 50, 51, 2, 3),
    box('line2', 50, 51, 3, 4),
  ],
}))

const { provinceFor, adjacentProvinces } = await import('../src/core/provinces')

describe('provinceFor', () => {
  it.each([
    ['its south edge', { lat: 0, lon: 5 }],
    ['its north edge', { lat: 10, lon: 5 }],
    ['its west edge', { lat: 5, lon: 0 }],
    ['its east edge', { lat: 5, lon: 10 }],
  ])('counts a point on %s as inside, whatever centroid is nearer', (_edge, pos) => {
    expect(provinceFor(pos).id).toBe('A')
  })

  it.each([
    ['south', { lat: -0.01, lon: 5 }, 'south'],
    ['north', { lat: 10.01, lon: 5 }, 'north'],
    ['west', { lat: 5, lon: -0.01 }, 'west'],
    ['east', { lat: 5, lon: 10.01 }, 'east'],
  ])('does not count a point just past the %s edge', (_edge, pos, nearest) => {
    expect(provinceFor(pos).id).toBe(nearest)
  })

  it('needs both coordinates inside, not just one', () => {
    expect(provinceFor({ lat: 5, lon: 25 }).id).toBe('east')
    expect(provinceFor({ lat: 25, lon: 5 }).id).toBe('north')
  })

  it('picks the nearest centroid among the boxes that contain the point', () => {
    expect(provinceFor({ lat: 4, lon: 4.5 }).id).toBe('ovl')
    expect(provinceFor({ lat: 6, lon: 5 }).id).toBe('A')
  })

  it('falls back to the nearest centroid when no box contains the point', () => {
    expect(provinceFor({ lat: 52, lon: 3.9 }).id).toBe('line2')
  })
})

describe('adjacentProvinces', () => {
  it('lists the nearest centroids first, without the province itself', () => {
    expect(adjacentProvinces('line0', 3).map((b) => b.id)).toEqual(['line1', 'line3', 'line2'])
    expect(adjacentProvinces('line2').map((b) => b.id)).toEqual(['line3', 'line1'])
  })

  it('is empty for an unknown province', () => {
    expect(adjacentProvinces('nope')).toEqual([])
  })
})
