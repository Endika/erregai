import { FUELS, DEFAULT_FUEL, otherFuels, otherFuelValue } from '../src/core/fuels'
describe('fuels', () => {
  it('default fuel exists in catalog', () => {
    expect(FUELS.some((f) => f.id === DEFAULT_FUEL)).toBe(true)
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
