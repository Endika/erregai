import type { Settings } from './app/settings'
import type { FuelId } from './core/fuels'
import type { LatLon } from './core/geo'
import { nearbyRadars, type Radar, type RadarHit } from './core/radars'
import { nearbyServiceAreas, type ServiceArea, type ServiceAreaHit } from './core/services'
import type { LayoutTab, PhoneStationsTab } from './ui/layout'
import type { ViewNotice } from './ui/status'

// Bound radars drawn/listed on the map tab: filter by the active radius, then cap
// icons and list rows so a dense urban area can't flood Leaflet or the DOM.
const RADAR_MARKER_CAP = 60
const RADAR_LIST_CAP = 10
// Service areas are far sparser than radars, so a lower cap still covers any
// realistic radius without crowding the map.
const SERVICE_MARKER_CAP = 30

export function radarsOnMap(pos: LatLon, radars: readonly Radar[], radiusKm: number): RadarHit[] {
  return nearbyRadars(pos, radars, radiusKm, RADAR_MARKER_CAP)
}

export function serviceAreasOnMap(
  pos: LatLon,
  areas: readonly ServiceArea[],
  radiusKm: number,
): ServiceAreaHit[] {
  return nearbyServiceAreas(pos, areas, radiusKm, SERVICE_MARKER_CAP)
}

// The list counts what it shows, so it does not hang on the map layer toggle.
export function radarsInList(pos: LatLon, radars: readonly Radar[], radiusKm: number): RadarHit[] {
  return nearbyRadars(pos, radars, radiusKm, RADAR_LIST_CAP)
}

export function mapLayersAround(
  pos: LatLon,
  settings: Pick<Settings, 'radarLayerEnabled' | 'servicesLayerEnabled' | 'radiusKm'>,
  radars: readonly Radar[],
  areas: readonly ServiceArea[],
): { radarHits: RadarHit[]; serviceHits: ServiceAreaHit[] } {
  const { radarLayerEnabled, servicesLayerEnabled, radiusKm } = settings
  return {
    radarHits: radarLayerEnabled ? radarsOnMap(pos, radars, radiusKm) : [],
    serviceHits: servicesLayerEnabled ? serviceAreasOnMap(pos, areas, radiusKm) : [],
  }
}

export function frameKey(pos: LatLon, radiusKm: number): string {
  return `${pos.lat},${pos.lon},${radiusKm}`
}

// On a desktop List shares the map too, and frames the radius like Map does.
export function framesRadius(tab: LayoutTab, desktop: boolean): boolean {
  return tab === 'map' || (tab === 'list' && desktop)
}

// Entering such a tab reframes the radius; a mere data refresh keeps the user's own pan and zoom.
export function resetsFrame(previous: LayoutTab, tab: LayoutTab, desktop: boolean): boolean {
  return framesRadius(tab, desktop) && previous !== tab
}

export function phoneTabAfter(
  current: PhoneStationsTab,
  tab: LayoutTab,
  desktop: boolean,
): PhoneStationsTab {
  return !desktop && (tab === 'list' || tab === 'map') ? tab : current
}

export function radarsTab(desktop: boolean): 'list' | 'map' {
  return desktop ? 'list' : 'map'
}

// On a desktop the view does not scroll, its panes do; a re-render of the same
// tab and pane carries their scroll over.
export function carriesPaneScroll(
  desktop: boolean,
  tab: LayoutTab,
  renderedTab: LayoutTab | undefined,
  pane: string,
  renderedPane: string | undefined,
): boolean {
  return desktop && tab === renderedTab && pane === renderedPane
}

export type FirstRun = 'checking' | 'intro' | 'search'

export function isIntroducing(hasPos: boolean, firstRun: FirstRun | undefined): boolean {
  return !hasPos && (firstRun === 'intro' || firstRun === 'search')
}

// Skipped while still checking the permission: the default fuel stands.
export function fuelToSave(firstRun: FirstRun | undefined, chosen: FuelId): FuelId | undefined {
  return firstRun && firstRun !== 'checking' ? chosen : undefined
}

// Granted needs no explaining, and denied would only reach the refusal later.
export function firstRunStep(permission: PermissionState | undefined): 'locate' | 'intro' {
  return permission === 'granted' || permission === 'denied' ? 'locate' : 'intro'
}

export function isInlineError(notice: ViewNotice | undefined): boolean {
  return notice?.kind === 'location' || notice?.kind === 'loadFailed'
}

// Loading and an empty radius are ordinary states and stay quiet; a failure gets a toned box.
export function noticeBox(notice: ViewNotice): { tone: 'warn' | 'error' } | undefined {
  if (notice.kind === 'location') return { tone: 'warn' }
  return notice.kind === 'loadFailed' ? { tone: 'error' } : undefined
}

export function drawsSplit(
  hasLayers: boolean,
  introducing: boolean,
  notice: ViewNotice | undefined,
): boolean {
  return hasLayers && !introducing && !notice
}

export type PaneContent = 'radars' | 'noRadars' | 'stations' | 'placeholder' | 'none'

export function paneContent(
  pane: 'stations' | 'radars',
  listedRadars: number,
  stations: number,
  noStations: ViewNotice | undefined,
): PaneContent {
  if (pane === 'radars') return listedRadars > 0 ? 'radars' : 'noRadars'
  if (stations > 0) return 'stations'
  // A failed load already speaks from the banner above.
  return noStations && noStations.kind !== 'loadFailed' ? 'placeholder' : 'none'
}

// The open card covers the pane on a desktop; its rows must not take focus behind it.
export function paneIsInert(cardOpen: boolean, host: 'sheet' | 'pane' | 'overlay'): boolean {
  return cardOpen && host === 'pane'
}

export function refreshAction(hasPos: boolean): 'refresh' | 'locate' {
  return hasPos ? 'refresh' : 'locate'
}

export function pricesUnavailable(error: string | undefined, stationCount: number): boolean {
  return error !== undefined && stationCount === 0
}

// The trip view says what is left without prices; the top banner would say it
// twice. A refused location takes that place while no trip runs.
export function tripLoadFailed(
  unavailable: boolean,
  tripActive: boolean,
  gpsDenied: boolean,
): boolean {
  return unavailable && (tripActive || !gpsDenied)
}

export function themeAttribute(theme: Settings['theme']): string | undefined {
  return theme === 'system' ? undefined : theme
}

export interface TripVisibility {
  hidden: boolean
  resumed: boolean
}

// The position watch outlives a hidden page but gets no fixes there, so the
// trip alerts pause until the page is back, and then say so.
export function tripVisibility(
  active: boolean,
  visible: boolean,
  wasHidden: boolean,
): TripVisibility {
  if (!active) return { hidden: false, resumed: false }
  if (!visible) return { hidden: true, resumed: false }
  return { hidden: false, resumed: wasHidden }
}
