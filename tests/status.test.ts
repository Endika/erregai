import {
  formatAge,
  freshnessStamp,
  freshnessText,
  locationProblem,
  needsRefreshOnReconnect,
  viewNotice,
  viewNoticeText,
} from '../src/ui/status'
import { DEFAULT_SETTINGS } from '../src/app/settings'
import type { AppState } from '../src/app/store'
import { setLocale, t } from '../src/i18n'

const state = (over: Partial<AppState>): AppState => ({
  stations: [],
  loading: false,
  settings: { ...DEFAULT_SETTINGS },
  ...over,
})

const base = { hasPos: true, nearby: 0, radiusKm: 15, loading: false, locating: false }

describe('viewNotice', () => {
  it('shows nothing when there is something nearby, even with an error elsewhere', () => {
    expect(viewNotice({ ...base, nearby: 3, error: 'boom' })).toBeUndefined()
  })
  it('a failed load with nothing to show is a load failure, never "try a larger radius"', () => {
    expect(viewNotice({ ...base, error: 'Failed to fetch' })).toStrictEqual({
      kind: 'loadFailed',
      serviceDown: undefined,
    })
    expect(viewNotice({ ...base, error: 'API 503', serviceDown: true })).toStrictEqual({
      kind: 'loadFailed',
      serviceDown: true,
    })
  })
  it('nothing nearby while still loading is loading, not empty', () => {
    expect(viewNotice({ ...base, loading: true })).toEqual({ kind: 'loading' })
  })
  it('nothing nearby after a good load is the empty state', () => {
    expect(viewNotice(base)).toEqual({ kind: 'empty', radiusKm: 15 })
  })
  it('without a position: locating, then the location problem', () => {
    expect(viewNotice({ ...base, hasPos: false, locating: true })).toEqual({ kind: 'loading' })
    expect(viewNotice({ ...base, hasPos: false })).toEqual({ kind: 'loading' })
    expect(viewNotice({ ...base, hasPos: false, locating: true, locationError: 'denied' })).toEqual(
      { kind: 'loading' },
    )
    expect(viewNotice({ ...base, hasPos: false, locationError: 'denied' })).toEqual({
      kind: 'location',
      reason: 'denied',
    })
  })
})

describe('viewNoticeText', () => {
  it.each([
    ['offline, whoever failed', true, true, 'error.load.offline'],
    ['offline', true, false, 'error.load.offline'],
    ['the service', false, true, 'error.load.server'],
    ['the connection', false, false, 'error.load.network'],
    ['an unknown cause', false, undefined, 'error.load.network'],
  ])('a failed load blames only what it should: %s', (_n, offline, serviceDown, hint) => {
    expect(viewNoticeText({ kind: 'loadFailed', serviceDown }, offline)).toStrictEqual({
      title: t('error.load.title'),
      hint: t(hint),
    })
  })
  it('says only that it is loading, and how far it looked when nothing is near', () => {
    expect(viewNoticeText({ kind: 'loading' }, false)).toStrictEqual({ title: t('app.loading') })
    expect(viewNoticeText({ kind: 'empty', radiusKm: 15 }, false)).toStrictEqual({
      title: t('list.empty').replace('{radius}', '15'),
    })
  })
  it('a denied location says how to fix it', () => {
    expect(viewNoticeText({ kind: 'location', reason: 'denied' }, false)).toEqual({
      title: t('error.location.denied'),
      hint: t('error.location.deniedHint'),
    })
  })
})

describe('freshnessText', () => {
  const storedAt = new Date(2026, 9, 1, 16, 56, 12).getTime()
  const loaded = state({ dataDate: '01/10/2026 16:56:12', dataStoredAt: storedAt })

  it('leaves "Loading…" once a load ends in error', () => {
    expect(freshnessText(state({ error: 'boom' }), false, storedAt)).toBe('')
  })
  it('reports refreshing while busy', () => {
    expect(freshnessText(loaded, true, storedAt)).toBe(t('app.refreshing'))
  })
  it('says how old the prices are, short enough for the header', () => {
    setLocale('es')
    expect(freshnessText(loaded, false, storedAt + 25 * 60_000)).toBe('Actualizado hace 25 min')
    setLocale('eu')
    expect(freshnessText(loaded, false, storedAt + 7 * 3_600_000)).toBe('Eguneratua duela 7 ordu')
    setLocale('va')
    expect(freshnessText(loaded, false, storedAt + 2 * 3_600_000)).toBe('Actualitzat fa 2 h')
    setLocale('es')
  })
})

describe('freshnessStamp', () => {
  it('keeps the absolute time for the tooltip and a machine-readable datetime', () => {
    setLocale('es')
    const storedAt = new Date(2026, 9, 1, 16, 56, 12).getTime()
    expect(freshnessStamp(state({ dataStoredAt: storedAt }))).toEqual({
      datetime: new Date(storedAt).toISOString(),
      title: 'Actualizado: 1 oct 2026, 16:56',
    })
    expect(freshnessStamp(state({}))).toBeUndefined()
  })
})

describe('formatAge', () => {
  it('moves up a unit exactly at an hour and at two days', () => {
    expect(formatAge(3_599_999, 'en')).toBe('59 minutes ago')
    expect(formatAge(3_600_000, 'en')).toBe('1 hour ago')
    expect(formatAge(2 * 86_400_000 - 1, 'en')).toBe('47 hours ago')
    expect(formatAge(2 * 86_400_000, 'en')).toBe('2 days ago')
  })
  it('formats Valencian through Catalan', () => {
    expect(formatAge(2 * 3_600_000, 'va')).toBe('fa 2 hores')
  })
})

describe('locationProblem', () => {
  it('reads a denied permission apart from any other failure', () => {
    expect(locationProblem({ code: 1 })).toBe('denied')
    expect(locationProblem({ code: 3 })).toBe('unavailable')
    expect(locationProblem(new Error('x'))).toBe('unavailable')
    expect(locationProblem(null)).toBe('unavailable')
    expect(locationProblem(undefined)).toBe('unavailable')
    expect(locationProblem('denied')).toBe('unavailable')
  })
})

afterAll(() => setLocale('es'))

describe('formatAge without Intl data for the locale', () => {
  afterEach(() => vi.restoreAllMocks())

  it('falls back to the locale own words, never to English', () => {
    vi.spyOn(Intl.RelativeTimeFormat, 'supportedLocalesOf').mockReturnValue([])
    expect(formatAge(25 * 60_000, 'eu')).toBe('duela 25 min')
    expect(formatAge(7 * 3_600_000, 'eu')).toBe('duela 7 h')
    expect(formatAge(3 * 86_400_000, 'eu')).toBe('duela 3 egun')
    expect(formatAge(7 * 3_600_000, 'gl', 'short')).toBe('hai 7 h')
  })
})

describe('needsRefreshOnReconnect', () => {
  const HOUR = 3_600_000
  const NOW = 100 * HOUR
  const pos = { lat: 43.263, lon: -2.935 }
  it('refreshes after a refresh that failed over cached prices', () => {
    expect(
      needsRefreshOnReconnect(state({ pos, refreshError: 'x', dataStoredAt: NOW - HOUR }), NOW),
    ).toBe(true)
  })
  it('refreshes prices exactly as old as the cache keeps them', () => {
    expect(needsRefreshOnReconnect(state({ pos, dataStoredAt: NOW - 6 * HOUR }), NOW)).toBe(true)
  })
  it('leaves fresh prices that loaded fine alone', () => {
    expect(needsRefreshOnReconnect(state({ pos, dataStoredAt: NOW - HOUR }), NOW)).toBe(false)
  })
  it('waits while a load is already running', () => {
    expect(needsRefreshOnReconnect(state({ pos, error: 'x', loading: true }), NOW)).toBe(false)
  })
})
