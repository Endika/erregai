import { PriceServiceError } from './price-service-error'
import { normalizeStation, type RawStation, type Station } from '../core/station'

export type FetchFn = typeof fetch
export const API_BASE =
  'https://energia.serviciosmin.gob.es/ServiciosRestCarburantes/PreciosCarburantes'
export interface ProvinceResult {
  fecha: string
  stations: Station[]
}

export async function fetchProvince(id: string, fetchFn: FetchFn = fetch): Promise<ProvinceResult> {
  const res = await fetchFn(`${API_BASE}/EstacionesTerrestres/FiltroProvincia/${id}`)
  if (!res.ok) throw new PriceServiceError(`API ${res.status} for province ${id}`)
  const data = await readJson(res, id)
  if (!isProvincePayload(data))
    throw new PriceServiceError(`unexpected response for province ${id}`)
  const list = data.ListaEESSPrecio
  const stations = list
    .filter((raw) => raw['IDEESS'])
    .map(normalizeStation)
    .filter((s) => Number.isFinite(s.pos.lat) && Number.isFinite(s.pos.lon))
  // A stray station without id or coordinates is skipped, but losing all of them means the fields moved.
  if (list.length > 0 && stations.length === 0)
    throw new PriceServiceError(`no usable station for province ${id}`)
  return { fecha: data.Fecha, stations }
}

async function readJson(res: Response, id: string): Promise<unknown> {
  try {
    return await res.json()
  } catch {
    throw new PriceServiceError(`response for province ${id} is not JSON`)
  }
}

function isProvincePayload(
  data: unknown,
): data is { Fecha: string; ListaEESSPrecio: RawStation[] } {
  const { Fecha, ListaEESSPrecio } = (data ?? {}) as Record<string, unknown>
  return typeof Fecha === 'string' && Fecha !== '' && Array.isArray(ListaEESSPrecio)
}
