import { vi } from 'vitest'
import { fetchProvince } from '../src/adapters/api'
import { PriceServiceError } from '../src/adapters/price-service-error'

const fakeFetch = (body: unknown, ok = true): typeof fetch =>
  (async () => ({ ok, status: ok ? 200 : 500, json: async () => body })) as unknown as typeof fetch

describe('api', () => {
  it('parses a province payload into stations', async () => {
    const body = {
      Fecha: '14/07/2026',
      ResultadoConsulta: 'OK',
      ListaEESSPrecio: [
        {
          IDEESS: '1',
          Rótulo: 'REPSOL',
          Latitud: '40,0',
          'Longitud (WGS84)': '-3,0',
          'Precio Gasoleo A': '1,5',
        },
        {
          IDEESS: '2',
          Rótulo: 'CEPSA',
          Latitud: '',
          'Longitud (WGS84)': '',
          'Precio Gasoleo A': '1,4',
        }, // bad coords dropped
      ],
    }
    const res = await fetchProvince('28', fakeFetch(body))
    expect(res.fecha).toBe('14/07/2026')
    expect(res.stations.map((s) => s.id)).toEqual(['1'])
  })
  it('asks the ministry for the province it was given', async () => {
    const fetchFn = vi.fn(fakeFetch({ Fecha: '14/07/2026', ListaEESSPrecio: [] }))
    await fetchProvince('28', fetchFn)
    expect(fetchFn).toHaveBeenCalledWith(
      'https://energia.serviciosmin.gob.es/ServiciosRestCarburantes/PreciosCarburantes/EstacionesTerrestres/FiltroProvincia/28',
    )
  })
  it('names the status and the province on an http error, even with a well-formed body', async () => {
    const body = { Fecha: '14/07/2026', ListaEESSPrecio: [] }
    const err = await fetchProvince('28', fakeFetch(body, false)).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(PriceServiceError)
    expect((err as Error).message).toBe('API 500 for province 28')
  })
  it('blames the service for a body that is not JSON, and only the service', async () => {
    const notJson = (async () => ({
      ok: true,
      status: 200,
      json: async () => {
        throw new SyntaxError('Unexpected token <')
      },
    })) as unknown as typeof fetch
    const err = await fetchProvince('28', notJson).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(PriceServiceError)
    expect((err as Error).message).toBe('response for province 28 is not JSON')
  })
  it('lets a network failure through as it came, not as a service error', async () => {
    const down = new TypeError('Failed to fetch')
    const err = await fetchProvince('28', (async () => {
      throw down
    }) as unknown as typeof fetch).catch((e: unknown) => e)
    expect(err).toBe(down)
    expect(err).not.toBeInstanceOf(PriceServiceError)
  })
  it.each([
    ['not an object', null],
    ['no list', { Fecha: '14/07/2026' }],
    ['a list that is not an array', { Fecha: '14/07/2026', ListaEESSPrecio: {} }],
    ['no date', { ListaEESSPrecio: [] }],
    ['an empty date', { Fecha: '', ListaEESSPrecio: [] }],
    ['a date that is not text', { Fecha: 20260714, ListaEESSPrecio: [] }],
  ])('rejects a payload with %s', async (_name, body) => {
    const err = await fetchProvince('28', fakeFetch(body)).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(PriceServiceError)
    expect((err as Error).message).toBe('unexpected response for province 28')
  })
  it('drops a station with only one usable coordinate', async () => {
    const body = {
      Fecha: '14/07/2026',
      ListaEESSPrecio: [
        { IDEESS: '1', Latitud: '40,0', 'Longitud (WGS84)': '' },
        { IDEESS: '2', Latitud: '', 'Longitud (WGS84)': '-3,0' },
        { IDEESS: '3', Latitud: '40,1', 'Longitud (WGS84)': '-3,1' },
      ],
    }
    const { stations } = await fetchProvince('28', fakeFetch(body))
    expect(stations.map((s) => s.id)).toEqual(['3'])
  })
  it('throws when every station lost its coordinates', async () => {
    const body = {
      Fecha: '14/07/2026',
      ListaEESSPrecio: [{ IDEESS: '1', Lat: '40,0', Lon: '-3,0' }],
    }
    const err = await fetchProvince('28', fakeFetch(body)).catch((e: unknown) => e)
    expect(err).toBeInstanceOf(PriceServiceError)
    expect((err as Error).message).toBe('no usable station for province 28')
  })
  it('skips a station without IDEESS and keeps the rest', async () => {
    const body = {
      Fecha: '14/07/2026',
      ListaEESSPrecio: [
        { Latitud: '40,0', 'Longitud (WGS84)': '-3,0' },
        { IDEESS: '2', Latitud: '40,1', 'Longitud (WGS84)': '-3,1' },
      ],
    }
    const { stations } = await fetchProvince('28', fakeFetch(body))
    expect(stations.map((s) => s.id)).toEqual(['2'])
  })
})
