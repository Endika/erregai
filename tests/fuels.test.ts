import { FUELS, DEFAULT_FUEL, otherFuels, otherFuelValue } from '../src/core/fuels'
describe('fuels', () => {
  it('maps gasoleoA to the API key', () => {
    const f = FUELS.find((x) => x.id === 'gasoleoA')!
    expect(f.apiKey).toBe('Precio Gasoleo A')
  })
  it('default fuel exists in catalog', () => {
    expect(FUELS.some((f) => f.id === DEFAULT_FUEL)).toBe(true)
  })
  it('every fuel has a unique id and non-empty i18nKey', () => {
    const ids = FUELS.map((f) => f.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(FUELS.every((f) => f.i18nKey.length > 0)).toBe(true)
  })
  it('reads each fuel from the Ministerio key it publishes it under', () => {
    expect(FUELS.map((f) => f.apiKey)).toEqual([
      'Precio Gasoleo A',
      'Precio Gasoleo Premium',
      'Precio Gasoleo B',
      'Precio Gasolina 95 E5',
      'Precio Gasolina 98 E5',
      'Precio Gases licuados del petróleo',
      'Precio Gas Natural Comprimido',
      'Precio Gas Natural Licuado',
    ])
  })
  it('lists the fuels outside the quick picker in catalogue order', () => {
    expect(otherFuels()).toEqual(['gasoleoB', 'glp', 'gnc', 'gnl'])
  })
  it('shows an uncommon fuel in the other select and nothing for a common one', () => {
    expect(otherFuelValue('glp')).toBe('glp')
    expect(otherFuelValue('gasoleoA')).toBe('')
    expect(otherFuelValue('gasolina95')).toBe('')
  })
})
