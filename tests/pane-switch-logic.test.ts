import { paneLabel } from '../src/ui/pane-switch-logic'
import { setLocale } from '../src/i18n'

describe('paneLabel', () => {
  beforeEach(() => setLocale('es'))

  it('names the stations plainly and the radars with how many are listed', () => {
    expect(paneLabel('stations', 4)).toBe('Gasolineras')
    expect(paneLabel('radars', 4)).toBe('Radares (4)')
    expect(paneLabel('radars', 0)).toBe('Radares (0)')
  })
})
