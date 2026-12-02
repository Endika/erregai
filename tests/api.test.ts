import { vi } from 'vitest'
import { fetchProvince } from '../src/adapters/api'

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
      'https://sedeaplicaciones.minetur.gob.es/ServiciosRESTCarburantes/PreciosCarburantes/EstacionesTerrestres/FiltroProvincia/28',
    )
  })
  it('names the status and the province on an http error, even with a well-formed body', async () => {
    const body = { Fecha: '14/07/2026', ListaEESSPrecio: [] }
    await expect(fetchProvince('28', fakeFetch(body, false))).rejects.toThrow(
      'API 500 for province 28',
    )
  })
  it('accepts a province with no stations at all', async () => {
    const body = { Fecha: '14/07/2026', ListaEESSPrecio: [] }
    await expect(fetchProvince('28', fakeFetch(body))).resolves.toEqual({
      fecha: '14/07/2026',
      stations: [],
    })
  })
  it.each([
    ['not an object', null],
    ['no list', { Fecha: '14/07/2026' }],
    ['a list that is not an array', { Fecha: '14/07/2026', ListaEESSPrecio: {} }],
    ['no date', { ListaEESSPrecio: [] }],
    ['an empty date', { Fecha: '', ListaEESSPrecio: [] }],
    ['a date that is not text', { Fecha: 20260714, ListaEESSPrecio: [] }],
  ])('rejects a payload with %s', async (_name, body) => {
    await expect(fetchProvince('28', fakeFetch(body))).rejects.toThrow(
      'unexpected response for province 28',
    )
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
    await expect(fetchProvince('28', fakeFetch(body))).rejects.toThrow()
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
  it('throws when no station has an IDEESS', async () => {
    const body = {
      Fecha: '14/07/2026',
      ListaEESSPrecio: [{ Latitud: '40,0', 'Longitud (WGS84)': '-3,0' }],
    }
    await expect(fetchProvince('28', fakeFetch(body))).rejects.toThrow()
  })
})
