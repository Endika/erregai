import { aheadOffset } from '../src/ui/map-ahead'

const SIZE = { x: 400, y: 300 }
const close = (a: { x: number; y: number }, b: { x: number; y: number }) => {
  expect(a.x).toBeCloseTo(b.x, 6)
  expect(a.y).toBeCloseTo(b.y, 6)
}

describe('aheadOffset', () => {
  it('splits a diagonal heading across both axes', () => {
    const s = Math.SQRT1_2
    close(aheadOffset(45, SIZE), { x: 120 * s, y: -90 * s })
  })
})
