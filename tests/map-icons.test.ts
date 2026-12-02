import { glyphSvg, serviceGlyph } from '../src/ui/map-icons'

describe('serviceGlyph', () => {
  it('gives a lone shop its own glyph', () => {
    expect(serviceGlyph(['shop'])).toBe('shop')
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
