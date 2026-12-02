import {
  canResizeMap,
  legendToggleIcon,
  markerColor,
  pinDiscHtml,
  pinIconBox,
  radarPaneZIndex,
  radiusFit,
  servicePopupModel,
  stationPin,
} from '../src/ui/map-logic'
import { glyphSvg } from '../src/ui/map-icons'
import { radiusBounds } from '../src/ui/map-frame'
import { priceReference } from '../src/core/pricing'
import { setLocale } from '../src/i18n'
import type { ServiceArea } from '../src/core/services'
import type { Station } from '../src/core/station'

const station = (id: string, price?: number): Station => ({
  id,
  brand: 'REPSOL',
  name: 'REPSOL',
  pos: { lat: 43, lon: -3 },
  address: '',
  town: '',
  schedule: '',
  prices: price === undefined ? {} : { gasoleoA: price },
})

const area = (extra: Partial<ServiceArea> = {}): ServiceArea => ({
  id: 'w1',
  lat: 41,
  lon: -1,
  services: [],
  ...extra,
})

// Wednesday 2026-01-07, 12:00 local.
const midday = new Date(2026, 0, 7, 12, 0)

beforeEach(() => setLocale('es'))

describe('markerColor', () => {
  it('trims what the sheet defines and falls back to grey when it defines nothing', () => {
    expect(markerColor('  #0a7  ')).toBe('#0a7')
    expect(markerColor('')).toBe('#666666')
    expect(markerColor('   ')).toBe('#666666')
  })
})

describe('pinDiscHtml', () => {
  it('draws the glyph at 60% of the pin on a coloured disc with a ring', () => {
    const html = pinDiscHtml('fuel', 26, {
      fill: '#0a7',
      glyphColor: '#ffffff',
      ring: '#111111',
      ringWidth: 3,
    })
    expect(html).toBe(
      '<span class="map-pin__disc" style="background:#0a7;color:#ffffff;' +
        'box-shadow:0 0 0 3px #111111, 0 1px 3px rgba(0, 0, 0, 0.35)">' +
        `${glyphSvg('fuel', 16)}</span>`,
    )
  })
})

describe('pinIconBox', () => {
  it('anchors the pin on its centre and the popups on its top', () => {
    expect(pinIconBox(26)).toEqual({
      iconSize: [26, 26],
      iconAnchor: [13, 13],
      popupAnchor: [0, -13],
      tooltipAnchor: [0, -13],
    })
  })
})

describe('stationPin', () => {
  const reference = () =>
    priceReference([station('a', 1.2), station('b', 1.4), station('c', 1.6)], 'gasoleoA')

  it('colours the pin by band and names brand and price', () => {
    expect(stationPin(station('a', 1.2), 'gasoleoA', reference(), false)).toEqual({
      kind: 'cheap',
      size: 26,
      ring: '#ffffff',
      ringWidth: 2,
      zIndexOffset: 0,
      tooltip: 'REPSOL · 1,200',
    })
  })

  it('makes the selected pin bigger, ringed in dark and above the rest', () => {
    expect(stationPin(station('c', 1.6), 'gasoleoA', reference(), true)).toEqual({
      kind: 'expensive',
      size: 34,
      ring: '#111111',
      ringWidth: 3,
      zIndexOffset: 1000,
      tooltip: 'REPSOL · 1,600',
    })
  })

  it('keeps a station without a band or a price on the map, grey and dashed', () => {
    expect(stationPin(station('a', 1.2), 'gasoleoA', undefined, false).kind).toBe('unknown')
    const none = stationPin(station('x'), 'gasoleoA', reference(), false)
    expect(none.kind).toBe('unknown')
    expect(none.tooltip).toBe('REPSOL · —')
  })
})

describe('servicePopupModel', () => {
  it('titles the area by name, or says it is unnamed', () => {
    expect(servicePopupModel(area({ name: 'Área X' }), midday).title).toBe('Área X')
    expect(servicePopupModel(area(), midday).title).toBe('Área de servicio')
  })

  it('lists what it offers, only when it offers something', () => {
    const offers = servicePopupModel(area({ services: ['fuel', 'restaurant'] }), midday)
    expect(offers.services).toBe('Gasolinera · Restaurante')
    expect(servicePopupModel(area(), midday)).not.toHaveProperty('services')
  })

  it('states the hours and whether it is open when they are tagged', () => {
    const open = servicePopupModel(area({ hours: 'Mo-Su 07:00-23:00' }), midday)
    expect(open.hours).toEqual({
      status: 'open',
      label: 'Abierto ahora',
      text: 'Mo-Su 07:00-23:00',
    })
    const closed = servicePopupModel(area({ hours: 'Mo-Su 18:00-23:00' }), midday)
    expect(closed.hours).toMatchObject({ status: 'closed', label: 'Cerrado ahora' })
    const soon = servicePopupModel(area({ hours: 'Mo-Su 07:00-12:20' }), midday)
    expect(soon.hours).toMatchObject({ status: 'closing-soon', label: 'Cierra pronto' })
  })

  it('makes no claim without hours, or with hours it cannot read', () => {
    expect(servicePopupModel(area(), midday)).not.toHaveProperty('hours')
    expect(servicePopupModel(area({ hours: '' }), midday)).not.toHaveProperty('hours')
    expect(
      servicePopupModel(area({ hours: 'when the owner feels like it' }), midday),
    ).not.toHaveProperty('hours')
  })
})

describe('radarPaneZIndex', () => {
  it('puts the radars under the stations on the map tab and over them while driving', () => {
    expect(radarPaneZIndex(false)).toBe('590')
    expect(radarPaneZIndex(true)).toBe('620')
  })
})

describe('radiusFit', () => {
  it('frames the radius box with room for the edge pins', () => {
    const pos = { lat: 43.263, lon: -2.935 }
    const { south, west, north, east } = radiusBounds(pos, 15)
    expect(radiusFit(pos, 15)).toEqual({
      corners: [
        [south, west],
        [north, east],
      ],
      padding: [16, 16],
    })
  })
})

describe('canResizeMap', () => {
  it('sizes only a container on the page with a real box', () => {
    expect(canResizeMap(true, 390, 380)).toBe(true)
    expect(canResizeMap(false, 390, 380)).toBe(false)
    expect(canResizeMap(true, 0, 380)).toBe(false)
    expect(canResizeMap(true, 390, 0)).toBe(false)
  })
})

describe('legendToggleIcon', () => {
  it('draws one coloured dot and one line per band, six px apart', () => {
    const line = (y: number, kind: string) =>
      `<circle cx="5" cy="${y}" r="2.75" style="fill:var(--map-marker-${kind})"/>` +
      `<path d="M10.5 ${y}H20" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>`
    expect(legendToggleIcon()).toBe(
      '<svg class="map-legend__icon" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">' +
        line(6, 'cheap') +
        line(12, 'mid') +
        line(18, 'expensive') +
        '</svg>',
    )
  })
})
