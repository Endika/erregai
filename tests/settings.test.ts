import { loadSettings, saveSettings, DEFAULT_SETTINGS } from '../src/app/settings'

const memStore = (): Storage => {
  const m = new Map<string, string>()
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
    removeItem: (k) => void m.delete(k),
    clear: () => m.clear(),
    key: () => null,
    length: 0,
  } as Storage
}

describe('settings', () => {
  it('returns defaults when empty', () => {
    expect(loadSettings(memStore())).toEqual(DEFAULT_SETTINGS)
  })
  it('defaults to sorting by price and following the system theme', () => {
    expect(DEFAULT_SETTINGS).toMatchObject({ sort: 'price', theme: 'system' })
  })
  it('round-trips saved settings', () => {
    const s = memStore()
    saveSettings({ ...DEFAULT_SETTINGS, fuel: 'gasolina95', radiusKm: 25 }, s)
    expect(loadSettings(s).fuel).toBe('gasolina95')
    expect(loadSettings(s).radiusKm).toBe(25)
  })
  it('loads a save from before the trip sort was retired, and drops it', () => {
    expect(DEFAULT_SETTINGS).not.toHaveProperty('tripSort')
    const s = memStore()
    s.setItem('erregai.settings', JSON.stringify({ tripSort: 'distance', radiusKm: 20 }))
    const loaded = loadSettings(s)
    expect(loaded).toEqual({ ...DEFAULT_SETTINGS, radiusKm: 20 })
    saveSettings(loaded, s)
    expect(s.getItem('erregai.settings')).not.toContain('tripSort')
  })
  it('gives a save from before the tank setting a 50 l tank', () => {
    expect(DEFAULT_SETTINGS.tankLitres).toBe(50)
    const s = memStore()
    s.setItem('erregai.settings', JSON.stringify({ radiusKm: 20 }))
    expect(loadSettings(s).tankLitres).toBe(50)
  })
  it('ignores corrupt json and returns defaults', () => {
    const s = memStore()
    s.setItem('erregai.settings', '{bad')
    expect(loadSettings(s)).toEqual(DEFAULT_SETTINGS)
  })
  it('provides radar defaults and preserves them across a partial merge', () => {
    const s = memStore()
    s.setItem('erregai.settings', JSON.stringify({ radiusKm: 20 }))
    const merged = loadSettings(s)
    expect(merged.radiusKm).toBe(20)
    expect(merged.radarAlertsEnabled).toBe(true)
    expect(merged.radarAlertDistanceM).toBe(800)
    expect(merged.radarSound).toBe(true)
  })
  it('defaults alerts to full volume with vibration on', () => {
    expect(DEFAULT_SETTINGS.alertVolume).toBe(1)
    expect(DEFAULT_SETTINGS.alertVibrate).toBe(true)
  })
  it('provides alert volume and vibration defaults for settings saved before they existed', () => {
    const s = memStore()
    s.setItem('erregai.settings', JSON.stringify({ radiusKm: 20, radarSound: true }))
    const merged = loadSettings(s)
    expect(merged.alertVolume).toBe(1)
    expect(merged.alertVibrate).toBe(true)
  })
  it('defaults fuel alerts to cheap mode with 2 km distance and sound on', () => {
    expect(DEFAULT_SETTINGS.fuelAlertMode).toBe('cheap')
    expect(DEFAULT_SETTINGS.fuelAlertDistanceM).toBe(2000)
    expect(DEFAULT_SETTINGS.fuelSound).toBe(true)
  })
  it('provides fuel defaults across a partial merge', () => {
    const s = memStore()
    s.setItem('erregai.settings', JSON.stringify({ radiusKm: 20 }))
    const merged = loadSettings(s)
    expect(merged.fuelAlertMode).toBe('cheap')
    expect(merged.fuelAlertDistanceM).toBe(2000)
    expect(merged.fuelSound).toBe(true)
  })
})
