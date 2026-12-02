import { metersOptions, numberOptions } from '../src/ui/settings-logic'
import { setLocale } from '../src/i18n'

beforeEach(() => setLocale('es'))

describe('numberOptions', () => {
  it('lists the fixed choices with their unit', () => {
    expect(numberOptions([5, 10], 10, 'km')).toEqual([
      { value: '5', label: '5 km' },
      { value: '10', label: '10 km' },
    ])
  })

  it('keeps a value saved before the choices existed, in its numeric place', () => {
    const values = (current: number) =>
      numberOptions([5, 10, 50], current, 'km').map((o) => o.value)
    expect(values(500)).toEqual(['5', '10', '50', '500'])
    expect(values(7)).toEqual(['5', '7', '10', '50'])
    expect(values(100)).toEqual(['5', '10', '50', '100'])
  })

  it('leaves the choices untouched when it adds one', () => {
    const choices = [30, 50]
    numberOptions(choices, 40, 'l')
    expect(choices).toEqual([30, 50])
  })

  it('formats the figure for the active locale', () => {
    setLocale('en')
    expect(numberOptions([1500], 1500, 'm')[0].label).toBe('1,500 m')
  })
})

describe('metersOptions', () => {
  it('labels whole kilometres without a trailing decimal and the rest as distances', () => {
    expect(metersOptions([300, 500, 800, 1000, 1500, 2000]).map((o) => o.label)).toEqual([
      '300 m',
      '500 m',
      '800 m',
      '1 km',
      '1,5 km',
      '2 km',
    ])
  })

  it('keeps the metres as the value', () => {
    expect(metersOptions([800, 1000]).map((o) => o.value)).toEqual(['800', '1000'])
  })
})
