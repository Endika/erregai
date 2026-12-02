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
  it('provides alert volume and vibration defaults for settings saved before they existed', () => {
    const s = memStore()
    s.setItem('erregai.settings', JSON.stringify({ radiusKm: 20, radarSound: true }))
    const merged = loadSettings(s)
    expect(merged.alertVolume).toBe(1)
    expect(merged.alertVibrate).toBe(true)
  })
})
