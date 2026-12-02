import 'leaflet/dist/leaflet.css'
import * as L from 'leaflet'
import type { Station } from '../core/station'
import type { FuelId } from '../core/fuels'
import type { LatLon } from '../core/geo'
import type { Radar } from '../core/radars'
import type { ServiceArea } from '../core/services'
import { priceReference, type PriceReference } from '../core/pricing'
import { glyphSvg, serviceGlyph, type Glyph } from './map-icons'
import { aheadOffset } from './map-ahead'
import { relabelMapLegend, renderMapLegend } from './map-legend'
import {
  canResizeMap,
  markerColor,
  pinDiscHtml,
  pinIconBox,
  radarPaneZIndex,
  radiusFit,
  servicePopupModel,
  stationPin,
  type MarkerKind,
  type PinLook,
} from './map-logic'
import { t } from '../i18n'

const TILE_URL = 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png'
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
const INITIAL_ZOOM = 12
const MARKER_KINDS: readonly MarkerKind[] = [
  'cheap',
  'mid',
  'expensive',
  'unknown',
  'user',
  'radar',
  'services',
]
const PIN_RADAR_SIZE = 24
const PIN_SERVICE_SIZE = 24
// Every layer is an L.Marker, and markers in one pane stack by latitude, so
// each layer gets a pane of its own. On the Map tab radars sit under the
// stations (600): along the A-8 a run of cameras otherwise buried the very
// prices the map is for. While driving the radar is the hazard, so it goes on
// top. Service areas are sparse and stay above, below the tooltips (650) and
// popups (700).
const PANE_SERVICES = 'erregai-services'
const PANE_RADARS = 'erregai-radars'
// "You are here" outranks everything: it used to win by being the last vector
// layer added, which the station pins no longer are.
const PANE_USER = 'erregai-user'

function readMarkerColors(): Record<MarkerKind, string> {
  const style = getComputedStyle(document.documentElement)
  const colors = {} as Record<MarkerKind, string>
  for (const kind of MARKER_KINDS) {
    colors[kind] = markerColor(style.getPropertyValue(`--map-marker-${kind}`))
  }
  return colors
}

function glyphIcon(glyph: Glyph, size: number, look: PinLook): L.DivIcon {
  return L.divIcon({
    className: 'map-pin',
    html: pinDiscHtml(glyph, size, look),
    ...pinIconBox(size),
  })
}

// Built as a real element rather than an HTML string: area names come from OSM,
// which anyone can edit, and must never be interpreted as markup.
function servicePopup(area: ServiceArea, now: Date): HTMLElement {
  const model = servicePopupModel(area, now)
  const wrapper = document.createElement('div')
  wrapper.className = 'service-popup'

  const title = document.createElement('strong')
  title.textContent = model.title
  wrapper.appendChild(title)

  if (model.services !== undefined) {
    const list = document.createElement('p')
    list.className = 'service-popup__services'
    list.textContent = model.services
    wrapper.appendChild(list)
  }

  if (model.hours) {
    const line = document.createElement('p')
    line.className = 'service-popup__hours'
    const badge = document.createElement('span')
    badge.dataset.schedule = model.hours.status
    badge.textContent = model.hours.label
    line.append(badge, ` ${model.hours.text}`)
    wrapper.appendChild(line)
  }
  return wrapper
}

export class MapView {
  private map?: L.Map
  private radarsOnTop = false
  private markers?: L.LayerGroup
  private radarMarkers?: L.LayerGroup
  private serviceMarkers?: L.LayerGroup
  private userMarker?: L.CircleMarker
  private radiusCircle?: L.Circle
  private fitControl?: L.Control
  private fitButton?: HTMLButtonElement
  private legend?: HTMLElement
  // The radius the Map tab last drew, so the fit control frames the current one.
  private frame?: { pos: LatLon; radiusKm: number }
  // Heading the view leads towards; set by the latest render, so a later
  // focus() keeps what lies ahead on screen too.
  private aheadDeg?: number
  private resizeObserver?: ResizeObserver

  constructor(private container: HTMLElement) {}

  render(
    pos: LatLon,
    stations: Station[],
    fuel: FuelId,
    onSelect: (s: Station) => void,
    // Pass the radius reference whenever the map draws a different set than the
    // list, or a pin's colour will disagree with its row.
    opts: {
      recenter?: boolean
      selectedId?: string
      reference?: PriceReference
      aheadDeg?: number
      // Drawn as a circle with a control to frame it; left out on the trip map,
      // whose radius moves with the car.
      radiusKm?: number
    } = {},
  ): void {
    if (!this.map) this.init(pos)
    if (!this.map || !this.markers) return

    this.aheadDeg = opts.aheadDeg
    if (opts.recenter) this.centerOn(pos, this.map.getZoom())
    const colors = readMarkerColors()
    // Re-read each time: the dark theme lifts the dot's blue for the dark tiles.
    this.userMarker?.setLatLng([pos.lat, pos.lon]).setStyle({ fillColor: colors.user })
    if (opts.radiusKm !== undefined) this.showRadius(this.map, pos, opts.radiusKm)
    else this.hideRadius()
    if (this.legend) relabelMapLegend(this.legend)
    this.markers.clearLayers()

    const reference = opts.reference ?? priceReference(stations, fuel)

    for (const station of stations) {
      const selected = station.id === opts.selectedId
      const pin = stationPin(station, fuel, reference, selected)
      const marker = L.marker([station.pos.lat, station.pos.lon], {
        icon: glyphIcon('fuel', pin.size, {
          fill: colors[pin.kind],
          glyphColor: '#ffffff',
          ring: pin.ring,
          ringWidth: pin.ringWidth,
        }),
        zIndexOffset: pin.zIndexOffset,
        keyboard: false,
      })
      marker.bindTooltip(pin.tooltip)
      marker.on('click', () => onSelect(station))
      this.markers.addLayer(marker)
      if (selected) marker.openTooltip()
    }
  }

  renderRadars(radars: readonly Radar[]): void {
    if (!this.map || !this.radarMarkers) return
    this.radarMarkers.clearLayers()
    const color = readMarkerColors().radar
    for (const radar of radars) {
      // Inverted on purpose: a violet camera on white keeps the hazard layer
      // visually lighter than the price pins it sits among.
      const marker = L.marker([radar.lat, radar.lon], {
        icon: glyphIcon('camera', PIN_RADAR_SIZE, {
          fill: '#ffffff',
          glyphColor: color,
          ring: color,
          ringWidth: 2,
        }),
        pane: PANE_RADARS,
        keyboard: false,
      })
      if (radar.via) marker.bindTooltip(radar.via)
      this.radarMarkers.addLayer(marker)
    }
  }

  clearRadars(): void {
    this.radarMarkers?.clearLayers()
  }

  // Teal pins whose glyph names what the area actually offers — cutlery for a
  // restaurant, a cup for a cafe, a pump for fuel. Areas that only have toilets
  // keep the plain square: no glyph would be honest about what's there.
  renderServiceAreas(areas: readonly ServiceArea[], now: Date = new Date()): void {
    if (!this.map || !this.serviceMarkers) return
    this.serviceMarkers.clearLayers()
    const color = readMarkerColors().services
    for (const area of areas) {
      const glyph = serviceGlyph(area.services)
      const marker = L.marker([area.lat, area.lon], {
        icon: glyph
          ? glyphIcon(glyph, PIN_SERVICE_SIZE, {
              fill: color,
              glyphColor: '#ffffff',
              ring: '#ffffff',
              ringWidth: 2,
            })
          : L.divIcon({
              className: 'map-service-marker',
              html: `<span class="map-service-marker__box" style="background:${color}"></span>`,
              iconSize: [14, 14],
            }),
        pane: PANE_SERVICES,
        keyboard: false,
      })
      marker.bindPopup(servicePopup(area, now))
      this.serviceMarkers.addLayer(marker)
    }
  }

  clearServiceAreas(): void {
    this.serviceMarkers?.clearLayers()
  }

  invalidateSize(): void {
    this.map?.invalidateSize()
  }

  raiseRadars(on: boolean): void {
    this.radarsOnTop = on
    const pane = this.map?.getPane(PANE_RADARS)
    if (pane) pane.style.zIndex = radarPaneZIndex(on)
  }

  fitRadius(pos: LatLon, radiusKm: number): void {
    const { corners, padding } = radiusFit(pos, radiusKm)
    this.map?.fitBounds(corners, { padding, animate: false })
  }

  private showRadius(map: L.Map, pos: LatLon, radiusKm: number): void {
    this.frame = { pos, radiusKm }
    const center = L.latLng(pos.lat, pos.lon)
    if (this.radiusCircle) {
      this.radiusCircle.setLatLng(center).setRadius(radiusKm * 1000)
    } else {
      this.radiusCircle = L.circle(center, {
        radius: radiusKm * 1000,
        className: 'map-radius',
        interactive: false,
        fill: false,
        weight: 2,
        dashArray: '6 6',
      }).addTo(map)
    }
    if (!this.fitControl) {
      const control = new L.Control({ position: 'topright' })
      control.onAdd = () => this.buildFitControl()
      this.fitControl = control.addTo(map)
    }
    if (this.fitButton) {
      this.fitButton.setAttribute('aria-label', t('map.fit'))
      this.fitButton.title = t('map.fit')
    }
  }

  private hideRadius(): void {
    this.frame = undefined
    this.radiusCircle?.remove()
    this.radiusCircle = undefined
    this.fitControl?.remove()
    this.fitControl = undefined
    this.fitButton = undefined
  }

  private buildFitControl(): HTMLElement {
    const wrapper = L.DomUtil.create('div', 'leaflet-control map-control')
    const button = L.DomUtil.create('button', 'map-control__button map-fit', wrapper)
    button.type = 'button'
    button.innerHTML = glyphSvg('frame', 22)
    button.addEventListener('click', () => {
      if (this.frame) this.fitRadius(this.frame.pos, this.frame.radiusKm)
    })
    L.DomEvent.disableClickPropagation(wrapper)
    this.fitButton = button
    return wrapper
  }

  focus(pos: LatLon, zoom: number): void {
    this.centerOn(pos, zoom)
  }

  private centerOn(pos: LatLon, zoom: number): void {
    const map = this.map
    if (!map) return
    let center = L.latLng(pos.lat, pos.lon)
    if (this.aheadDeg !== undefined) {
      const offset = aheadOffset(this.aheadDeg, map.getSize())
      center = map.unproject(map.project(center, zoom).add([offset.x, offset.y]), zoom)
    }
    map.setView(center, zoom, { animate: false })
  }

  panTo(pos: LatLon): void {
    this.map?.panTo([pos.lat, pos.lon], { animate: true })
  }

  destroy(): void {
    this.resizeObserver?.disconnect()
    this.resizeObserver = undefined
    this.map?.remove()
    this.map = undefined
    this.markers = undefined
    this.radarMarkers = undefined
    this.serviceMarkers = undefined
    this.userMarker = undefined
    this.radiusCircle = undefined
    this.fitControl = undefined
    this.fitButton = undefined
    this.frame = undefined
    this.legend = undefined
  }

  private init(pos: LatLon): void {
    const map = L.map(this.container, { zoomControl: false }).setView(
      [pos.lat, pos.lon],
      INITIAL_ZOOM,
    )
    L.control.zoom({ position: 'bottomright' }).addTo(map)
    L.tileLayer(TILE_URL, { attribution: TILE_ATTRIBUTION, maxZoom: 19 }).addTo(map)
    map.createPane(PANE_SERVICES).style.zIndex = '610'
    map.createPane(PANE_RADARS).style.zIndex = radarPaneZIndex(this.radarsOnTop)
    map.createPane(PANE_USER).style.zIndex = '630'
    this.markers = L.layerGroup().addTo(map)
    this.radarMarkers = L.layerGroup().addTo(map)
    this.serviceMarkers = L.layerGroup().addTo(map)
    const legend = new L.Control({ position: 'bottomleft' })
    legend.onAdd = () => {
      const el = renderMapLegend()
      L.DomEvent.disableClickPropagation(el)
      L.DomEvent.disableScrollPropagation(el)
      this.legend = el
      return el
    }
    legend.addTo(map)
    const colors = readMarkerColors()
    this.userMarker = L.circleMarker([pos.lat, pos.lon], {
      pane: PANE_USER,
      radius: 7,
      color: '#ffffff',
      weight: 2,
      fillColor: colors.user,
      fillOpacity: 1,
    }).addTo(map)
    this.map = map
    this.watchSize()
  }

  // The one map moves between the Map, List and Trip containers, which change
  // size with the layout and not only with the window Leaflet already tracks.
  // A detached container measures 0×0 between tabs; sizing to that would pan
  // the view by half the map, so it is skipped.
  private watchSize(): void {
    if (typeof ResizeObserver === 'undefined') return
    this.resizeObserver = new ResizeObserver(() => {
      const el = this.container
      if (canResizeMap(el.isConnected, el.clientWidth, el.clientHeight)) this.map?.invalidateSize()
    })
    this.resizeObserver.observe(this.container)
  }
}
