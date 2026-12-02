import { glyphSvg, serviceGlyph } from '../src/ui/map-icons'

describe('serviceGlyph', () => {
  it('picks what a driver takes the exit for, not the first tag', () => {
    expect(serviceGlyph(['fuel', 'restaurant'])).toBe('cutlery')
    expect(serviceGlyph(['shop', 'cafe'])).toBe('cup')
    expect(serviceGlyph(['toilets', 'fuel'])).toBe('fuel')
  })

  it('treats fast food as a place to eat', () => {
    expect(serviceGlyph(['fast_food'])).toBe('cutlery')
  })

  it('gives a lone shop its own glyph', () => {
    expect(serviceGlyph(['shop'])).toBe('shop')
  })

  // 161 of the 996 baked areas have nothing glyph-worthy tagged; those must fall
  // back to the plain square rather than claim an amenity OSM never recorded.
  it('claims nothing for an area with no glyph-worthy amenity', () => {
    expect(serviceGlyph([])).toBeUndefined()
    expect(serviceGlyph(['toilets'])).toBeUndefined()
  })
})

describe('glyphSvg', () => {
  it('emits a sized, decorative svg for each glyph', () => {
    const svg = glyphSvg('camera', 16)
    expect(svg).toContain('width="16"')
    expect(svg).toContain('aria-hidden="true"')
    expect(svg).toMatch(/<path d="M[\d.]/)
  })
})
