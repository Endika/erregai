import {
  cheapestLabel,
  composeSlot,
  fuelKey,
  radarKey,
  slotId,
  splitKey,
  type SlotAlert,
} from '../src/ui/alert-slot-logic'
import { LOCALE_ORDER, setLocale, t } from '../src/i18n'
import { COMMON_FUELS } from '../src/core/fuels'

const slotAlert = (kind: SlotAlert['kind'], extra: Partial<SlotAlert> = {}): SlotAlert => ({
  kind,
  key: `${kind} key`,
  label: `${kind} label`,
  ...extra,
})

beforeEach(() => setLocale('es'))

describe('composeSlot', () => {
  it('is empty without alerts', () => {
    expect(composeSlot([])).toBeUndefined()
  })

  it('leads with the radar, then the cheapest, then the nearby station, whatever the input order', () => {
    const [radar, cheapest, nearby] = [slotAlert('radar'), slotAlert('cheapest'), slotAlert('fuel')]
    expect(composeSlot([nearby, cheapest, radar])).toEqual({
      primary: radar,
      more: [cheapest, nearby],
    })
    expect(composeSlot([nearby, cheapest])).toEqual({ primary: cheapest, more: [nearby] })
    expect(composeSlot([nearby])).toEqual({ primary: nearby, more: [] })
  })

  it('leaves the input order alone', () => {
    const input = [slotAlert('fuel'), slotAlert('radar')]
    composeSlot(input)
    expect(input.map((a) => a.kind)).toEqual(['fuel', 'radar'])
  })
})

describe('alert key lines', () => {
  it('reads WHAT · DISTANCE for a radar', () => {
    expect(radarKey(0.6032)).toBe('Radar · 600 m')
  })

  it('names brand and price before the distance for a station', () => {
    expect(fuelKey('REPSOL', 1.329, 1.437)).toBe('REPSOL 1,329 · 1,4 km')
    expect(fuelKey('EROSKI', 1.349, 0.9036)).toBe('EROSKI 1,349 · 900 m')
  })

  // 29 characters is what the slot holds at 390 px in the label's 1.125rem
  // semibold, measured in the browser; the old 35-character copy was cut.
  it('fits the cheapest label on one line at 390 px for every common fuel and locale', () => {
    for (const locale of LOCALE_ORDER) {
      setLocale(locale)
      for (const fuel of COMMON_FUELS) {
        const label = cheapestLabel(fuel)
        expect(label).toContain(t(`fuel.${fuel}`))
        expect(label.startsWith(t('trip.slot.more.cheapest'))).toBe(true)
        expect(label.length, `${locale}: ${label}`).toBeLessThanOrEqual(29)
      }
    }
  })
})

describe('slotId', () => {
  it('names the alert in the slot, not its distance', () => {
    const near = slotAlert('radar', { id: 'dgt-0', key: 'Radar · 400 m' })
    const far = slotAlert('radar', { id: 'dgt-0', key: 'Radar · 600 m' })
    const next = slotAlert('radar', { id: 'dgt-1', key: 'Radar · 800 m' })
    expect(slotId({ primary: near, more: [] })).toBe(slotId({ primary: far, more: [] }))
    expect(slotId({ primary: near, more: [] })).not.toBe(slotId({ primary: next, more: [] }))
    expect(slotId(undefined)).toBe('')
  })

  it('joins kind and id, falling back to the key without an id', () => {
    expect(slotId({ primary: slotAlert('radar', { id: 'dgt-0' }), more: [] })).toBe('radar:dgt-0')
    expect(slotId({ primary: slotAlert('fuel'), more: [] })).toBe('fuel:fuel key')
  })
})

describe('splitKey', () => {
  it('splits a key that opens with the brand', () => {
    expect(splitKey(slotAlert('fuel', { brand: 'REPSOL', key: 'REPSOL 1,329 · 1,4 km' }))).toEqual({
      brand: 'REPSOL',
      rest: '1,329 · 1,4 km',
    })
  })

  it('keeps the key whole without a brand, with an empty one or when the key does not open with it', () => {
    expect(splitKey(slotAlert('radar', { key: 'Radar · 600 m' }))).toBeUndefined()
    expect(splitKey(slotAlert('fuel', { brand: '', key: ' 1,329' }))).toBeUndefined()
    expect(splitKey(slotAlert('fuel', { brand: 'REPSOL', key: 'EROSKI 1,349' }))).toBeUndefined()
    expect(splitKey(slotAlert('fuel', { brand: 'REP', key: 'REPSOL 1,329' }))).toBeUndefined()
  })
})
