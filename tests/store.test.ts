import { vi } from 'vitest'
import { Store } from '../src/app/store'
import { DEFAULT_SETTINGS, loadSettings } from '../src/app/settings'
import { fetchProvince } from '../src/adapters/api'
import { PriceServiceError } from '../src/adapters/price-service-error'
import type { Kv, CacheEntry } from '../src/adapters/cache'
import type { Station } from '../src/core/station'

const memKv = (): Kv => {
  const m = new Map<string, CacheEntry>()
  return {
    get: async (id) => m.get(id),
    put: async (e) => {
      m.set(e.id, e)
    },
  }
}
const brokenKv = (): Kv => ({
  get: async () => {
    throw new Error('idb read failed')
  },
  put: async () => {
    throw new Error('idb write failed')
  },
})
const stn = (id: string): Station => ({
  id,
  brand: 'X',
  name: 'X',
  pos: { lat: 40.4, lon: -3.7 },
  address: '',
  town: '',
  schedule: '',
  prices: { gasoleoA: 1.5 },
})

describe('store.loadFor', () => {
  it('sets error and does not throw on network failure', async () => {
    const fake = async () => {
      throw new Error('boom')
    }
    const store = new Store({ fetchProvince: fake, kv: memKv(), now: () => 1000 })
    await store.loadFor({ lat: 40.4168, lon: -3.7038 })
    expect(store.state.error).toBeTruthy()
    expect(store.state.loading).toBe(false)
  })
  it('ensureAround merges current + adjacent provinces, deduped by id', async () => {
    const calls: string[] = []
    // fetch echoes the province id into the returned station id so we can assert the union
    const fake = async (id: string) => {
      calls.push(id)
      return { fecha: 'x', stations: [stn(`p${id}`), stn('shared')] }
    }
    const store = new Store({ fetchProvince: fake, kv: memKv(), now: () => 1000 })
    await store.ensureAround({ lat: 40.4168, lon: -3.7038 }, 2) // Madrid + 2 neighbours = 3 provinces
    expect(calls.length).toBe(3)
    const ids = store.state.stations.map((s) => s.id)
    expect(ids.filter((x) => x === 'shared').length).toBe(1) // deduped across provinces
    expect(new Set(ids).size).toBe(ids.length)
  })
  it('serves fresh cache without refetch, and refresh() forces a refetch', async () => {
    let calls = 0
    const fake = async () => {
      calls++
      return { fecha: `f${calls}`, stations: [stn('1')] }
    }
    const kv = memKv()
    let clock = 1000
    const store = new Store({ fetchProvince: fake, kv, now: () => clock })
    await store.loadFor({ lat: 40.4168, lon: -3.7038 }) // miss -> fetch (calls=1)
    await store.loadFor({ lat: 40.4168, lon: -3.7038 }) // fresh cache -> no fetch
    expect(calls).toBe(1)
    await store.refresh() // forced -> refetch
    expect(calls).toBe(2)
    expect(store.state.dataDate).toBe('f2')
  })
  it('keeps stale cached data visible when a background refetch fails', async () => {
    let calls = 0
    const fake = async () => {
      calls++
      if (calls > 1) throw new Error('offline')
      return { fecha: 'f1', stations: [stn('1')] }
    }
    const kv = memKv()
    let clock = 1000
    const store = new Store({ fetchProvince: fake, kv, now: () => clock })
    await store.loadFor({ lat: 40.4168, lon: -3.7038 }) // fetch ok, cached at t=1000
    clock = 1000 + 7 * 60 * 60 * 1000 // now stale (past 6h TTL)
    await store.loadFor({ lat: 40.4168, lon: -3.7038 }) // shows stale, revalidate fails
    expect(store.state.stations.length).toBe(1) // stale data still visible
    expect(store.state.error).toBeUndefined() // failure with cache present is not the no-data error
    expect(store.state.refreshError).toBe('offline') // but it is still reported
    expect(store.state.dataStoredAt).toBe(1000) // so the UI can say how old the prices are
  })
  it.each([
    ['the service answering badly', new PriceServiceError('API 503'), true],
    ['the connection', new Error('Failed to fetch'), false],
  ])(
    'tells a failure of %s from the other, over cached data or without it',
    async (_n, err, down) => {
      let failing = false
      const fake = async () => {
        if (failing) throw err
        return { fecha: 'f1', stations: [stn('1')] }
      }
      const MADRID = { lat: 40.4168, lon: -3.7038 }
      const empty = new Store({ fetchProvince: fake, kv: memKv(), now: () => 1000 })
      failing = true
      await empty.loadFor(MADRID)
      expect([empty.state.error, empty.state.serviceDown]).toEqual([err.message, down])

      const cached = new Store({ fetchProvince: fake, kv: memKv(), now: () => 1000 })
      failing = false
      await cached.loadFor(MADRID)
      expect(cached.state.serviceDown).toBe(false)
      failing = true
      await cached.refresh()
      expect([cached.state.refreshError, cached.state.serviceDown]).toEqual([err.message, down])
      failing = false
      await cached.refresh()
      expect(cached.state.serviceDown).toBe(false)
    },
  )
  it('does not blame the service when only some of the failures were its own', async () => {
    const fake = async (id: string) => {
      throw id === '28' ? new PriceServiceError('API 503') : new Error('Failed to fetch')
    }
    const store = new Store({ fetchProvince: fake, kv: memKv(), now: () => 1000 })
    await store.ensureAround({ lat: 40.4168, lon: -3.7038 }, 1)
    expect(store.state.serviceDown).toBe(false)
  })
  it('refresh() after a first load that failed with no cache retries that province', async () => {
    let online = false
    const fake = async () => {
      if (!online) throw new Error('offline')
      return { fecha: 'f1', stations: [stn('1')] }
    }
    const store = new Store({ fetchProvince: fake, kv: memKv(), now: () => 1000 })
    await store.loadFor({ lat: 40.4168, lon: -3.7038 })
    expect(store.state.error).toBe('offline')
    online = true
    await store.refresh()
    expect(store.state.error).toBeUndefined()
    expect(store.state.stations.length).toBe(1)
  })
  it('a malformed ministry response keeps the good cache and, with nothing cached, sets error', async () => {
    let body: unknown = {
      Fecha: '14/09/2026',
      ListaEESSPrecio: [{ IDEESS: '1', Latitud: '40,4', 'Longitud (WGS84)': '-3,7' }],
    }
    const fetchFn = (async () => ({
      ok: true,
      status: 200,
      json: async () => body,
    })) as unknown as typeof fetch
    const kv = memKv()
    let clock = 1000
    const store = new Store({
      fetchProvince: (id) => fetchProvince(id, fetchFn),
      kv,
      now: () => clock,
    })
    await store.loadFor({ lat: 40.4168, lon: -3.7038 })
    body = { Fecha: '15/09/2026', ListaPreciosEESS: [] }
    clock = 1000 + 7 * 60 * 60 * 1000
    await store.refresh()
    expect(store.state.stations.map((s) => s.id)).toEqual(['1'])
    expect(store.state.dataDate).toBe('14/09/2026')
    expect(store.state.refreshError).toBe('unexpected response for province 28')
    const reopened = new Store({
      fetchProvince: (id) => fetchProvince(id, fetchFn),
      kv: memKv(),
      now: () => clock,
    })
    await reopened.loadFor({ lat: 40.4168, lon: -3.7038 })
    expect(reopened.state.stations).toEqual([])
    expect(reopened.state.error).toBe('unexpected response for province 28')
  })
  it('a broken IndexedDB still loads from the network and reports storageFailed, not a location or network error', async () => {
    const fake = async () => ({ fecha: 'f1', stations: [stn('1')] })
    const store = new Store({ fetchProvince: fake, kv: brokenKv(), now: () => 1000 })
    await store.loadFor({ lat: 40.4168, lon: -3.7038 })
    expect(store.state.stations.map((s) => s.id)).toEqual(['1'])
    expect(store.state.dataDate).toBe('f1')
    expect(store.state.error).toBeUndefined()
    expect(store.state.storageFailed).toBe(true)
  })
})

const stubStorage = (): Storage => {
  const m = new Map<string, string>()
  return {
    getItem: (k) => m.get(k) ?? null,
    setItem: (k, v) => void m.set(k, v),
  } as Storage
}
const MADRID = { lat: 40.4168, lon: -3.7038 }
const ok = async () => ({ fecha: 'x', stations: [stn('1')] })

describe('store subscribers and settings', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', stubStorage())
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('starts from the default settings when there is no storage to read', () => {
    vi.unstubAllGlobals()
    const store = new Store({ fetchProvince: ok, kv: memKv(), now: () => 1000 })
    expect(store.state.settings).toEqual(DEFAULT_SETTINGS)
  })
  it('notifies on a settings change, persists it, and stops once unsubscribed', () => {
    const store = new Store({ fetchProvince: ok, kv: memKv(), now: () => 1000 })
    const fn = vi.fn()
    const stop = store.subscribe(fn)
    store.setSettings({ radiusKm: 25 })
    expect(fn).toHaveBeenCalledTimes(1)
    expect(loadSettings().radiusKm).toBe(25)
    stop()
    store.setSettings({ radiusKm: 30 })
    expect(fn).toHaveBeenCalledTimes(1)
  })
  it('refresh before any load fetches nothing', async () => {
    const fetchFn = vi.fn(ok)
    const store = new Store({ fetchProvince: fetchFn, kv: memKv(), now: () => 1000 })
    await store.refresh()
    expect(fetchFn).not.toHaveBeenCalled()
  })
})

describe('store cache handling', () => {
  it('shows cached stations while a stale province is refetched, and keeps them when that fails', async () => {
    const kv = memKv()
    await kv.put({ id: '28', fecha: 'old', stations: [stn('c')], storedAt: 0 })
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const store = new Store({
      fetchProvince: async () => {
        await gate
        throw new Error('offline')
      },
      kv,
      now: () => 7 * 60 * 60 * 1000,
    })
    let seenWhilePending = -1
    store.subscribe(() => {
      seenWhilePending = store.state.stations.length
    })
    const loading = store.loadFor(MADRID)
    await vi.waitFor(() => expect(seenWhilePending).toBe(1))
    release()
    await loading
    expect(store.state.stations.map((s) => s.id)).toEqual(['c'])
    expect(store.state.error).toBeUndefined()
    expect(store.state.refreshError).toBe('offline')
  })
  it('falls back to what it already holds when only the cache read breaks', async () => {
    const m = new Map<string, CacheEntry>()
    const kv: Kv = {
      get: async () => {
        throw new Error('idb read failed')
      },
      put: async (e) => {
        m.set(e.id, e)
      },
    }
    const fetchFn = vi.fn(ok)
    const store = new Store({ fetchProvince: fetchFn, kv, now: () => 1000 })
    await store.loadFor(MADRID)
    await store.loadFor(MADRID)
    expect(fetchFn).toHaveBeenCalledTimes(1)
    expect(store.state.storageFailed).toBe(true)
  })
})

describe('store batch feedback', () => {
  it('keeps the refresh error of one province when a later one loads fine', async () => {
    const kv = memKv()
    await kv.put({ id: '28', fecha: 'old', stations: [stn('c')], storedAt: 0 })
    const fetchFn = async (id: string) => {
      if (id === '28') throw new Error('offline')
      return { fecha: 'x', stations: [stn(`p${id}`)] }
    }
    const store = new Store({ fetchProvince: fetchFn, kv, now: () => 7 * 60 * 60 * 1000 })
    await store.ensureAround(MADRID, 1)
    expect(store.state.refreshError).toBe('offline')
    expect(store.state.error).toBeUndefined()
  })
  it('marks a province as loading while it is fetched and says so when it is done', async () => {
    let release: () => void = () => {}
    const gate = new Promise<void>((resolve) => {
      release = resolve
    })
    const store = new Store({
      fetchProvince: async () => {
        await gate
        return { fecha: 'x', stations: [stn('1')] }
      },
      kv: memKv(),
      now: () => 1000,
    })
    const seen: boolean[] = []
    store.subscribe(() => seen.push(store.state.loading))
    const loading = store.loadFor(MADRID)
    await vi.waitFor(() => expect(seen).toEqual([true]))
    expect(store.state.loading).toBe(true)
    release()
    await loading
    expect(seen).toEqual([true, false, false])
    expect(store.state.loading).toBe(false)
  })
})
