// @vitest-environment jsdom
import { renderBandLegend, renderList } from '../src/ui/list'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { renderRadarList } from '../src/ui/radar-list'
import { setLocale, t } from '../src/i18n'
import type { RadarHit } from '../src/core/radars'
import type { Station } from '../src/core/station'

const s = (id: string, price: number): Station => ({
  id,
  brand: 'REPSOL',
  name: 'REPSOL',
  pos: { lat: 40, lon: -3 },
  address: '',
  town: 'Madrid',
  schedule: '',
  prices: { gasoleoA: price },
})

describe('renderList', () => {
  it('renders a row per station with band attribute and price', () => {
    const el = document.createElement('div')
    renderList(el, [s('1', 1.2), s('2', 1.6)], 'gasoleoA', { lat: 40, lon: -3 }, () => {})
    const rows = el.querySelectorAll('[data-station]')
    expect(rows.length).toBe(2)
    expect(el.textContent).toContain('1,200')
    expect(rows[0].getAttribute('data-band')).toBe('cheap')
  })

  it('puts the brand and the price on the first line', () => {
    const el = document.createElement('div')
    renderList(el, [s('1', 1.739)], 'gasoleoA', { lat: 40, lon: -3 }, () => {})
    const row = el.querySelector('.station-row')!
    const [head, meta] = [...row.children]
    expect(head.className).toBe('station-row__head')
    expect([...head.children].map((c) => c.className)).toEqual([
      'station-row__brand',
      'station-row__price',
    ])
    expect(meta.className).toBe('station-row__meta')
  })

  it('shows the unit in the pill without voicing it twice', () => {
    const el = document.createElement('div')
    renderList(el, [s('1', 1.739)], 'gasoleoA', { lat: 40, lon: -3 }, () => {})
    const unit = el.querySelector('.station-row__price .station-row__price-unit')!
    expect(unit.textContent).toBe('€/l')
    expect(unit.getAttribute('aria-hidden')).toBe('true')
  })

  it('puts the town, the distance and the schedule on the second line', () => {
    const el = document.createElement('div')
    const closed = { ...s('1', 1.739), schedule: 'L-D: 06:00-22:00' }
    renderList(el, [closed], 'gasoleoA', { lat: 40, lon: -3 }, () => {}, {
      now: new Date(2026, 0, 7, 23, 30),
    })
    const meta = el.querySelector('.station-row__meta')!
    const parts = [...meta.children].filter((c) => c.getAttribute('aria-hidden') !== 'true')
    expect(parts.map((c) => c.className)).toEqual([
      'station-row__town',
      'station-row__distance',
      'station-row__schedule',
    ])
    expect(meta.textContent).toBe('Madrid·0,0 kmCerrado ahora')
  })
})

describe('renderBandLegend', () => {
  it('names the reference the colours compare against, then the three bands', () => {
    setLocale('es')
    const el = renderBandLegend(15)
    const summary = el.querySelector('summary')!
    expect(summary.querySelector('.band-legend__scope')?.textContent).toBe('En tu radio de 15 km:')
    const items = [...summary.querySelectorAll<HTMLElement>('.legend__item')]
    expect(items.map((i) => i.dataset.band)).toEqual(['cheap', 'mid', 'expensive'])
    expect(summary.textContent).toBe('En tu radio de 15 km: Barata Media Cara')
  })

  it('opens to the same explanation Settings gives, closed by default', () => {
    setLocale('es')
    const el = renderBandLegend(15)
    expect(el.tagName).toBe('DETAILS')
    expect((el as HTMLDetailsElement).open).toBe(false)
    expect(el.querySelector('.band-legend__about')?.textContent).toBe(t('band.legend.about'))
  })

  // Every distance is haversine; said once here rather than on every row.
  it('says once that the radius and the distances are straight-line', () => {
    setLocale('es')
    const notes = [...renderBandLegend(15).querySelectorAll('.band-legend__about')]
    expect(notes.map((n) => n.textContent)).toEqual([
      t('band.legend.about'),
      'El radio y las distancias se miden en línea recta, no por carretera.',
    ])
    const list = document.createElement('div')
    renderList(list, [s('a', 1.5)], 'gasoleoA', { lat: 40.1, lon: -3 }, () => {})
    expect(list.textContent).not.toContain('línea recta')
  })

  it('stays open across re-renders once the reader opened it', () => {
    const first = renderBandLegend(15) as HTMLDetailsElement
    first.open = true
    first.dispatchEvent(new Event('toggle'))
    expect((renderBandLegend(15) as HTMLDetailsElement).open).toBe(true)
    first.open = false
    first.dispatchEvent(new Event('toggle'))
    expect((renderBandLegend(15) as HTMLDetailsElement).open).toBe(false)
  })

  it('follows the locale and the radius', () => {
    setLocale('en')
    expect(renderBandLegend(50).querySelector('summary')!.textContent).toBe(
      'Within your 50 km radius: Cheap Mid Expensive',
    )
    setLocale('es')
  })
})

describe('renderRadarList', () => {
  const hit = (id: string, distanceKm: number): RadarHit =>
    ({ radar: { id, via: `N-${id}`, lat: 0, lon: 0 }, distanceKm }) as RadarHit

  it('marks each row with the camera glyph the map uses for radars, hidden from readers', () => {
    const el = renderRadarList([hit('1', 0.42), hit('2', 1.26)], 'radar.list.title', 5)
    const rows = [...el.querySelectorAll('.radar-list__row')]
    expect(rows).toHaveLength(2)
    for (const row of rows) {
      const icon = row.firstElementChild!
      expect(icon.classList.contains('radar-list__icon')).toBe(true)
      expect(icon.getAttribute('aria-hidden')).toBe('true')
      expect(icon.querySelector('svg.map-glyph')).not.toBeNull()
    }
  })

  it('lists the nearest rows up to the limit, with the distance and compass point of each', () => {
    const el = renderRadarList([hit('1', 0.42), hit('2', 1.26), hit('3', 2)], undefined, 2, {
      lat: 0.1,
      lon: 0,
    })
    expect(el.querySelector('.radar-list__title')).toBeNull()
    const rows = [...el.querySelectorAll('.radar-list__row')].map((r) => [
      r.querySelector('.radar-list__via')?.textContent,
      r.querySelector('.radar-list__distance')?.textContent,
    ])
    expect(rows).toEqual([
      ['N-1', '420 m al sur'],
      ['N-2', '1,3 km al sur'],
    ])
  })

  it('draws road, PK and direction apart, the direction only along a PK', () => {
    const radar = { id: 'x', via: 'A-8', lat: 0, lon: 0, pk: 112, dir: 'Bilbao', source: 'euskadi' }
    const el = renderRadarList([{ radar, distanceKm: 1 } as RadarHit], 'radar.list.title', 5)
    const text = (cls: string) => el.querySelector(`.radar-list__${cls}`)?.textContent
    expect(text('title')).toBe(t('radar.list.title'))
    expect(text('road')).toBe('A-8')
    expect(text('pk')).toBe('PK 112')
    expect(text('dir')).toBe('sentido Bilbao')
    expect(text('via')).toBe('A-8 PK 112 sentido Bilbao')
    const bare = renderRadarList([hit('1', 1)], undefined, 5)
    expect(bare.querySelector('.radar-list__via--pk')).toBeNull()
    expect(bare.querySelector('.radar-list__dir')).toBeNull()
  })
})

describe('radar row layout', () => {
  // One line when it fits; at 390px the direction drops below and only it is cut
  // short, with the separator dot clipped at the start of the line.
  it('never cuts the road or the PK, only the direction', () => {
    const css = readFileSync(resolve(import.meta.dirname, '../src/styles.css'), 'utf8').replace(
      /\/\*[\s\S]*?\*\//g,
      '',
    )
    // Every declaration aimed at a selector, across the rules that list it.
    const rule = (sel: string) =>
      [...css.matchAll(/\n([^{}\n][^{}]*)\{([^}]*)\}/g)]
        .filter((m) => m[1].split(',').some((s) => s.trim() === sel))
        .map((m) => m[2])
        .join('')
    expect(rule('.radar-list__via--pk')).toMatch(/flex-wrap: wrap/)
    for (const part of ['.radar-list__road', '.radar-list__pk']) {
      expect(rule(part)).toMatch(/flex: none/)
      expect(rule(part)).toMatch(/white-space: nowrap/)
    }
    expect(rule('.radar-list__dir')).toMatch(/min-width: 0/)
    expect(rule('.radar-list__dir')).toMatch(/max-width: 100%/)
    expect(rule('.radar-list__dir-text')).toMatch(/text-overflow: ellipsis/)
  })
})
