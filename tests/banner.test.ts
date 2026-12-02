import { statusBanner } from '../src/ui/banner'
import { DEFAULT_SETTINGS } from '../src/app/settings'
import type { AppState } from '../src/app/store'
import { t } from '../src/i18n'

const state = (over: Partial<AppState>): AppState => ({
  stations: [],
  loading: false,
  settings: { ...DEFAULT_SETTINGS },
  ...over,
})

const HOUR = 3_600_000
const ctx = { online: true, now: 10 * HOUR }

describe('statusBanner', () => {
  it.each([
    ['offline', false, true, 'Precios de hace 3 horas · sin conexión'],
    ['offline, whoever failed', false, false, 'Precios de hace 3 horas · sin conexión'],
    ['the service', true, true, 'Precios de hace 3 horas · el servicio del Ministerio no responde'],
    ['the connection', true, false, 'Precios de hace 3 horas · no se han podido actualizar'],
  ])(
    'a refresh failure over cached data says how old it is and who failed: %s',
    (_n, online, serviceDown, text) => {
      expect(
        statusBanner(state({ refreshError: 'x', serviceDown, dataStoredAt: 7 * HOUR }), {
          ...ctx,
          online,
        }),
      ).toEqual({ text, tone: 'notice' })
    },
  )
  it.each([
    [
      'the service',
      true,
      true,
      'El servicio del Ministerio no responde; se muestran los últimos datos guardados',
    ],
    [
      'the connection',
      true,
      false,
      'No se pudo actualizar; se muestran los últimos datos guardados',
    ],
    [
      'no connection',
      false,
      true,
      'No se pudo actualizar; se muestran los últimos datos guardados',
    ],
  ])('a refresh failure with no stored date drops the age: %s', (_n, online, serviceDown, text) => {
    expect(statusBanner(state({ refreshError: 'x', serviceDown }), { ...ctx, online })?.text).toBe(
      text,
    )
  })
  it('says it is offline over fresh prices that had no reason to refetch', () => {
    const fresh = state({
      pos: { lat: 43.263, lon: -2.935 },
      dataStoredAt: 10 * HOUR - 25 * 60_000,
    })
    expect(statusBanner(fresh, ctx)).toBeUndefined()
    expect(statusBanner(fresh, { ...ctx, online: false })).toEqual({
      text: t('status.cached.offline').replace('{age}', 'hace 25 minutos'),
      tone: 'notice',
    })
  })
  it('stays quiet offline while there are no prices yet to qualify', () => {
    expect(statusBanner(state({}), { ...ctx, online: false })).toBeUndefined()
  })
  it.each([
    [
      'the service',
      true,
      true,
      'El servicio del Ministerio no responde; vuelve a intentarlo en unos minutos.',
    ],
    [
      'the connection',
      false,
      true,
      'No se han podido descargar los precios; comprueba la conexión y vuelve a intentarlo.',
    ],
    [
      'no connection',
      true,
      false,
      'No hay conexión a internet; vuelve a intentarlo cuando tengas cobertura.',
    ],
  ])(
    'a failure that left no data is a human error, without the technical detail: %s',
    (_n, serviceDown, online, hint) => {
      const banner = statusBanner(state({ error: 'Failed to fetch', serviceDown }), {
        ...ctx,
        online,
      })
      expect(banner).toEqual({ text: `${t('error.load.title')}. ${hint}`, tone: 'error' })
      expect(banner?.text).not.toContain('Failed to fetch')
    },
  )
  it('an unavailable location is told apart from a denied one', () => {
    expect(statusBanner(state({}), { ...ctx, locationError: 'unavailable' })).toEqual({
      text: `${t('error.location.unavailable')}. ${t('error.location.unavailableHint')}`,
      tone: 'notice',
    })
  })
  it('errors the view already shows inline are not repeated in the banner', () => {
    expect(
      statusBanner(state({ error: 'boom' }), { ...ctx, locationError: 'denied', inline: true }),
    ).toBeUndefined()
    expect(
      statusBanner(state({ error: 'boom', storageFailed: true }), { ...ctx, inline: true }),
    ).toEqual({ text: t('error.storage'), tone: 'notice' })
  })
  it('a storage failure is a notice, shown alongside a refresh notice', () => {
    expect(statusBanner(state({ storageFailed: true }), ctx)).toEqual({
      text: t('error.storage'),
      tone: 'notice',
    })
    expect(statusBanner(state({ refreshError: 'x', storageFailed: true }), ctx)?.text).toBe(
      `${t('error.refreshFailed')} · ${t('error.storage')}`,
    )
  })
})
