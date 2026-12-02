import type { LatLon } from '../core/geo'
import type { Radar, RadarHit } from '../core/radars'
import { t } from '../i18n'
import { glyphSvg } from './map-icons'
import { viaParts, whereText } from './radar-list-logic'

function part(cls: string, text: string): HTMLElement {
  const el = document.createElement('span')
  el.className = `radar-list__${cls}`
  el.textContent = text
  return el
}

// With a PK the row reads "A-8 · PK 112 · sentido Bilbao"; the dots are drawn by
// CSS so a part that wraps to a new line does not start with one.
function renderVia(radar: Radar): HTMLElement {
  const { road, pk } = viaParts(radar)
  if (!pk) return part('via', road)
  const via = document.createElement('span')
  via.className = 'radar-list__via radar-list__via--pk'
  via.append(part('road', road), ' ', part('pk', pk.text))
  if (pk.dir !== undefined) {
    const dir = document.createElement('span')
    dir.className = 'radar-list__dir'
    dir.appendChild(part('dir-text', pk.dir))
    via.append(' ', dir)
  }
  return via
}

// Shared radar list used by both the trip view and the map tab: a list of radar
// hits (road, PK and direction + distance), nearest first, capped to `limit`.
// Without a title where a control above already names it.
export function renderRadarList(
  hits: readonly RadarHit[],
  titleKey: string | undefined,
  limit: number,
  origin?: LatLon,
): HTMLElement {
  const section = document.createElement('div')
  section.className = 'radar-list'

  if (titleKey) {
    const title = document.createElement('p')
    title.className = 'radar-list__title'
    title.textContent = t(titleKey)
    section.appendChild(title)
  }

  const list = document.createElement('div')
  list.className = 'radar-list__items'

  for (const hit of hits.slice(0, limit)) {
    const row = document.createElement('div')
    row.className = 'radar-list__row'

    const icon = document.createElement('span')
    icon.className = 'radar-list__icon'
    icon.setAttribute('aria-hidden', 'true')
    icon.innerHTML = glyphSvg('camera', 14)

    const via = renderVia(hit.radar)

    const distance = document.createElement('span')
    distance.className = 'radar-list__distance'
    distance.textContent = whereText(hit, origin)

    row.append(icon, via, distance)
    list.appendChild(row)
  }

  section.appendChild(list)
  return section
}
