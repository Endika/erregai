import { vi } from 'vitest'
import {
  openIdbKv,
  peekProvince,
  putProvince,
  isFresh,
  TTL_MS,
  type Kv,
  type CacheEntry,
} from '../src/adapters/cache'

const memKv = (): Kv => {
  const m = new Map<string, CacheEntry>()
  return {
    get: async (id) => m.get(id),
    put: async (e) => {
      m.set(e.id, e)
    },
  }
}
const res = { fecha: '14/07/2026', stations: [] }

describe('cache', () => {
  it('peekProvince returns a stored entry', async () => {
    const kv = memKv()
    await putProvince('28', res, 1000, kv)
    expect((await peekProvince('28', kv))?.id).toBe('28')
  })
  it('peekProvince returns a stale entry regardless of age; isFresh reflects the TTL boundary', async () => {
    const kv = memKv()
    await putProvince('28', res, 1000, kv)
    const e = await peekProvince('28', kv)
    expect(e?.id).toBe('28') // present even though stale
    expect(isFresh(e!, 1000 + TTL_MS - 1)).toBe(true)
    expect(isFresh(e!, 1000 + TTL_MS)).toBe(false)
    expect(isFresh(e!, 1000 + TTL_MS + 1)).toBe(false)
  })
})

interface FakeIdb {
  rows: Map<string, CacheEntry>
  opened: unknown[]
  created: unknown[]
  transactions: unknown[]
  stores: unknown[]
  failOpen: boolean
  failRequests: boolean
}

function installFakeIndexedDb(): FakeIdb {
  const fake: FakeIdb = {
    rows: new Map(),
    opened: [],
    created: [],
    transactions: [],
    stores: [],
    failOpen: false,
    failRequests: false,
  }
  const settle = (
    r: { onsuccess?: () => void; onerror?: () => void; error?: unknown },
    fail: boolean,
  ) =>
    void Promise.resolve().then(() => {
      if (fail) {
        r.error = new Error('idb failed')
        r.onerror?.()
      } else r.onsuccess?.()
    })
  const request = (result: unknown) => {
    const r: { result: unknown; onsuccess?: () => void; onerror?: () => void; error?: unknown } = {
      result,
    }
    settle(r, fake.failRequests)
    return r
  }
  const db = {
    createObjectStore: (...args: unknown[]) => fake.created.push(args),
    transaction: (...args: unknown[]) => {
      fake.transactions.push(args)
      return {
        objectStore: (name: unknown) => {
          fake.stores.push(name)
          return {
            get: (id: string) => request(fake.rows.get(id)),
            put: (e: CacheEntry) => {
              fake.rows.set(e.id, e)
              return request(e.id)
            },
          }
        },
      }
    },
  }
  vi.stubGlobal('indexedDB', {
    open: (...args: unknown[]) => {
      fake.opened.push(args)
      const r: {
        result: unknown
        onupgradeneeded?: () => void
        onsuccess?: () => void
        onerror?: () => void
        error?: unknown
      } = { result: db }
      void Promise.resolve().then(() => {
        r.onupgradeneeded?.()
        settle(r, fake.failOpen)
      })
      return r
    },
  })
  return fake
}

describe('openIdbKv', () => {
  let idb: FakeIdb
  beforeEach(() => {
    idb = installFakeIndexedDb()
  })
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('creates the province store keyed by id in the erregai database', async () => {
    await openIdbKv().get('28')
    expect(idb.opened).toEqual([['erregai', 1]])
    expect(idb.created).toEqual([['provinces', { keyPath: 'id' }]])
  })
  it('writes in a readwrite transaction and reads back in a readonly one, on the province store', async () => {
    const kv = openIdbKv()
    const entry: CacheEntry = { id: '28', fecha: 'f', stations: [], storedAt: 1 }
    await kv.put(entry)
    expect(await kv.get('28')).toBe(entry)
    expect(idb.transactions).toEqual([
      ['provinces', 'readwrite'],
      ['provinces', 'readonly'],
    ])
    expect(idb.stores).toEqual(['provinces', 'provinces'])
  })
  it('rejects when the database cannot be opened', async () => {
    idb.failOpen = true
    await expect(openIdbKv().get('28')).rejects.toThrow('idb failed')
  })
  it('rejects when a read or a write fails', async () => {
    idb.failRequests = true
    const kv = openIdbKv()
    await expect(kv.get('28')).rejects.toThrow('idb failed')
    await expect(kv.put({ id: '28', fecha: 'f', stations: [], storedAt: 1 })).rejects.toThrow(
      'idb failed',
    )
  })
})
