import { searchPlaces, type Place } from '../core/places'
import { t } from '../i18n'

export interface PlaceSearchResult {
  hits: Place[]
  // Said only once the list has loaded and a real query found nothing in it.
  status: string
}

export function searchPlaceList(rawQuery: string, places: readonly Place[]): PlaceSearchResult {
  const query = rawQuery.trim()
  const hits = searchPlaces(query, places)
  const none = places.length > 0 && hits.length === 0 && query.length >= 2
  return { hits, status: none ? t('place.search.none').replace('{query}', query) : '' }
}

export function placeStripText(): { before: string; after: string } {
  const [before, after = ''] = t('place.manual').split('{place}')
  return { before, after }
}
