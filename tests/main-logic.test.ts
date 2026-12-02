import {
  carriesPaneScroll,
  drawsSplit,
  firstRunStep,
  frameKey,
  fuelToSave,
  isInlineError,
  isIntroducing,
  mapLayersAround,
  noticeBox,
  paneContent,
  paneIsInert,
  phoneTabAfter,
  pricesUnavailable,
  radarsInList,
  radarsOnMap,
  radarsTab,
  refreshAction,
  resetsFrame,
  serviceAreasOnMap,
  themeAttribute,
  tripLoadFailed,
  tripVisibility,
} from '../src/main-logic'
import type { Radar } from '../src/core/radars'
import type { ServiceArea } from '../src/core/services'
import type { ViewNotice } from '../src/ui/status'

const POS = { lat: 40, lon: -3 }

const radars = (n: number): Radar[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `r${i}`,
    via: 'A-2',
    lat: 40 + (i + 1) * 0.001,
    lon: -3,
    source: 'dgt',
  }))

const areas = (n: number): ServiceArea[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `a${i}`,
    lat: 40 + (i + 1) * 0.001,
    lon: -3,
    services: [],
  }))

const loading: ViewNotice = { kind: 'loading' }
const failed: ViewNotice = { kind: 'loadFailed' }

describe('layers around the position', () => {
  it('caps the radars on the map at 60, nearest first', () => {
    const hits = radarsOnMap(POS, radars(70), 50)
    expect(hits).toHaveLength(60)
    expect(hits[0].radar.id).toBe('r0')
    expect(hits[59].radar.id).toBe('r59')
  })

  it('caps the radars in the list at 10 and the service areas on the map at 30', () => {
    expect(radarsInList(POS, radars(70), 50)).toHaveLength(10)
    expect(serviceAreasOnMap(POS, areas(40), 50)).toHaveLength(30)
  })

  it('keeps only what lies inside the radius', () => {
    expect(radarsOnMap(POS, radars(70), 1.2)).toHaveLength(10)
    expect(serviceAreasOnMap(POS, areas(5), 0.25)).toHaveLength(2)
  })

  it('draws a layer only when its toggle is on', () => {
    const on = { radarLayerEnabled: true, servicesLayerEnabled: true, radiusKm: 50 }
    const both = mapLayersAround(POS, on, radars(3), areas(2))
    expect([both.radarHits.length, both.serviceHits.length]).toEqual([3, 2])
    const off = { ...on, radarLayerEnabled: false }
    expect(mapLayersAround(POS, off, radars(3), areas(2))).toEqual({
      radarHits: [],
      serviceHits: both.serviceHits,
    })
    const noServices = { ...on, servicesLayerEnabled: false }
    expect(mapLayersAround(POS, noServices, radars(3), areas(2)).serviceHits).toEqual([])
  })
})

describe('map framing', () => {
  it('names the frame by position and radius', () => {
    expect(frameKey({ lat: 43.5, lon: -2.25 }, 15)).toBe('43.5,-2.25,15')
  })

  it('reframes on entering Map, and List too on a desktop, but not on staying put', () => {
    expect(resetsFrame('list', 'map', false)).toBe(true)
    expect(resetsFrame('trip', 'list', true)).toBe(true)
    expect(resetsFrame('trip', 'list', false)).toBe(false)
    expect(resetsFrame('map', 'map', false)).toBe(false)
    expect(resetsFrame('list', 'list', true)).toBe(false)
    expect(resetsFrame('map', 'trip', true)).toBe(false)
    expect(resetsFrame('list', 'settings', false)).toBe(false)
  })
})

describe('tabs', () => {
  it('remembers the stations tab the phone last showed, and only on a phone', () => {
    expect(phoneTabAfter('list', 'map', false)).toBe('map')
    expect(phoneTabAfter('map', 'list', false)).toBe('list')
    expect(phoneTabAfter('list', 'trip', false)).toBe('list')
    expect(phoneTabAfter('map', 'settings', false)).toBe('map')
    expect(phoneTabAfter('map', 'list', true)).toBe('map')
  })

  it('shows the radars where they live on each layout', () => {
    expect(radarsTab(true)).toBe('list')
    expect(radarsTab(false)).toBe('map')
  })

  it('carries the pane scroll only on a desktop re-render of the same tab and pane', () => {
    expect(carriesPaneScroll(true, 'list', 'list', 'radars', 'radars')).toBe(true)
    expect(carriesPaneScroll(false, 'list', 'list', 'radars', 'radars')).toBe(false)
    expect(carriesPaneScroll(true, 'list', 'trip', 'radars', 'radars')).toBe(false)
    expect(carriesPaneScroll(true, 'list', 'list', 'stations', 'radars')).toBe(false)
    expect(carriesPaneScroll(true, 'list', undefined, 'stations', undefined)).toBe(false)
  })
})

describe('first run', () => {
  it('introduces the app only without a position, on the intro or the town search', () => {
    expect(isIntroducing(false, 'intro')).toBe(true)
    expect(isIntroducing(false, 'search')).toBe(true)
    expect(isIntroducing(false, 'checking')).toBe(false)
    expect(isIntroducing(false, undefined)).toBe(false)
    expect(isIntroducing(true, 'intro')).toBe(false)
  })

  it('saves the fuel chosen on the intro, not while the permission is still being checked', () => {
    expect(fuelToSave('intro', 'glp')).toBe('glp')
    expect(fuelToSave('search', 'glp')).toBe('glp')
    expect(fuelToSave('checking', 'glp')).toBeUndefined()
    expect(fuelToSave(undefined, 'glp')).toBeUndefined()
  })

  it('explains first unless the permission is already settled', () => {
    expect(firstRunStep('granted')).toBe('locate')
    expect(firstRunStep('denied')).toBe('locate')
    expect(firstRunStep('prompt')).toBe('intro')
    expect(firstRunStep(undefined)).toBe('intro')
  })
})

describe('notices', () => {
  it('speaks inline only for a location problem or a failed load', () => {
    expect(isInlineError({ kind: 'location', reason: 'denied' })).toBe(true)
    expect(isInlineError(failed)).toBe(true)
    expect(isInlineError(loading)).toBe(false)
    expect(isInlineError({ kind: 'empty', radiusKm: 15 })).toBe(false)
    expect(isInlineError(undefined)).toBe(false)
  })

  it('boxes a failure in a tone and leaves loading and empty as plain text', () => {
    expect(noticeBox({ kind: 'location', reason: 'denied' })).toEqual({ tone: 'warn' })
    expect(noticeBox(failed)).toEqual({ tone: 'error' })
    expect(noticeBox(loading)).toBeUndefined()
    expect(noticeBox({ kind: 'empty', radiusKm: 15 })).toBeUndefined()
  })

  it('draws the desktop split only with layers, past the intro and with nothing to say', () => {
    expect(drawsSplit(true, false, undefined)).toBe(true)
    expect(drawsSplit(false, false, undefined)).toBe(false)
    expect(drawsSplit(true, true, undefined)).toBe(false)
    expect(drawsSplit(true, false, loading)).toBe(false)
  })
})

describe('paneContent', () => {
  it('lists the radars, or says there are none, when the pane shows radars', () => {
    expect(paneContent('radars', 3, 9, undefined)).toBe('radars')
    expect(paneContent('radars', 0, 9, undefined)).toBe('noRadars')
  })

  it('lists the stations when there are any, whatever the notice', () => {
    expect(paneContent('stations', 0, 1, loading)).toBe('stations')
  })

  it('says why there are no stations, except after a failed load that the banner already voices', () => {
    expect(paneContent('stations', 5, 0, loading)).toBe('placeholder')
    expect(paneContent('stations', 5, 0, failed)).toBe('none')
    expect(paneContent('stations', 5, 0, undefined)).toBe('none')
  })
})

describe('the card over the pane', () => {
  it('shuts the pane to focus only while a card sits in its place', () => {
    expect(paneIsInert(true, 'pane')).toBe(true)
    expect(paneIsInert(true, 'sheet')).toBe(false)
    expect(paneIsInert(true, 'overlay')).toBe(false)
    expect(paneIsInert(false, 'pane')).toBe(false)
  })
})

describe('refresh and prices', () => {
  it('refreshes with a position and asks for one without', () => {
    expect(refreshAction(true)).toBe('refresh')
    expect(refreshAction(false)).toBe('locate')
  })

  it('has no prices when a load failed and nothing is cached', () => {
    expect(pricesUnavailable('boom', 0)).toBe(true)
    expect(pricesUnavailable('boom', 3)).toBe(false)
    expect(pricesUnavailable(undefined, 0)).toBe(false)
  })

  it('lets a refused location take the notice before a trip starts, never during one', () => {
    expect(tripLoadFailed(true, true, true)).toBe(true)
    expect(tripLoadFailed(true, false, false)).toBe(true)
    expect(tripLoadFailed(true, false, true)).toBe(false)
    expect(tripLoadFailed(false, true, false)).toBe(false)
  })
})

describe('themeAttribute', () => {
  it('leaves the system theme to the browser and names the others', () => {
    expect(themeAttribute('system')).toBeUndefined()
    expect(themeAttribute('dark')).toBe('dark')
    expect(themeAttribute('light')).toBe('light')
  })
})

describe('tripVisibility', () => {
  it('forgets a hidden page when no trip runs', () => {
    expect(tripVisibility(false, false, true)).toEqual({ hidden: false, resumed: false })
    expect(tripVisibility(false, true, true)).toEqual({ hidden: false, resumed: false })
  })

  it('notes the page going away and says so once it is back', () => {
    expect(tripVisibility(true, false, false)).toEqual({ hidden: true, resumed: false })
    expect(tripVisibility(true, true, true)).toEqual({ hidden: false, resumed: true })
    expect(tripVisibility(true, true, false)).toEqual({ hidden: false, resumed: false })
  })
})
