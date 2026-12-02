import {
  newHeadingState,
  nextHeading,
  GPS_HEADING_MIN_SPEED_MPS,
  HEADING_MIN_MOVE_M,
} from '../src/core/heading'
import { haversineKm, type LatLon } from '../src/core/geo'

// ~1 m of latitude, so offsets read in metres.
const M = 1 / 111_195
const north = (from: LatLon, m: number): LatLon => ({ lat: from.lat + m * M, lon: from.lon })
const START: LatLon = { lat: 40, lon: -3 }

describe('nextHeading', () => {
  it('starts with neither a heading nor an anchor', () => {
    expect(newHeadingState()).toStrictEqual({ headingDeg: undefined, anchor: undefined })
  })

  it('needs the speed to be above the threshold, not equal to it', () => {
    const s = nextHeading(newHeadingState(), START, {
      heading: 90,
      speed: GPS_HEADING_MIN_SPEED_MPS,
    })
    expect(s.headingDeg).toBeUndefined()
  })

  it('keeps the last GPS heading once the car slows down', () => {
    let s = nextHeading(newHeadingState(), START, { heading: 90, speed: 20 })
    s = nextHeading(s, { lat: START.lat + 5 * M, lon: START.lon }, { heading: 300, speed: 0.3 })
    expect(s.headingDeg).toBe(90)
  })

  it('counts a move exactly as long as the threshold as a move', () => {
    const moved = north(START, 60)
    const exactM = haversineKm(START, moved) * 1000
    let s = nextHeading(newHeadingState(), START)
    s = nextHeading(s, moved, { accuracy: exactM })
    expect(s.headingDeg).toBeCloseTo(0, 0)
  })

  it('requires more movement when the fix is less accurate than the threshold', () => {
    let s = nextHeading(newHeadingState(), START)
    s = nextHeading(s, north(START, HEADING_MIN_MOVE_M + 5), { accuracy: 60 })
    expect(s.headingDeg).toBeUndefined()
    s = nextHeading(s, north(START, 70), { accuracy: 60 })
    expect(s.headingDeg).toBeCloseTo(0, 0)
  })
})
