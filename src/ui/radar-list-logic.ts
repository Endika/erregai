import { bearingDeg, type LatLon } from '../core/geo'
import type { Radar, RadarHit } from '../core/radars'
import { t } from '../i18n'
import { formatDistance, formatNumber, formatPk } from '../i18n/format'

const COMPASS = ['n', 'ne', 'e', 'se', 's', 'sw', 'w', 'nw'] as const

// Many radars carry only their road, so with an origin each row also says which
// way it lies: "2,5 km al norte" tells seven "A-8" rows apart.
export function whereText(hit: RadarHit, origin: LatLon | undefined): string {
  const distance = formatDistance(hit.distanceKm)
  if (!origin) return distance
  const point = COMPASS[Math.round(bearingDeg(origin, hit.radar) / 45) % 8]
  return t(`radar.toward.${point}`).replace('{distance}', distance)
}

function dirText(dir: string): string {
  if (dir === 'creciente' || dir === 'decreciente') return t(`radar.dir.${dir}`)
  return t('radar.dir.to').replace('{place}', dir)
}

export interface ViaParts {
  road: string
  // Without a PK the row is the bare road: a direction alone would float.
  pk?: { text: string; dir?: string }
}

export function viaParts(radar: Radar): ViaParts {
  if (radar.pk === undefined) return { road: radar.via }
  return {
    road: radar.via,
    pk: {
      text: t('radar.pk').replace('{pk}', formatPk(radar.pk)),
      dir: radar.dir ? dirText(radar.dir) : undefined,
    },
  }
}

export function radarAlertLabel(radar: Radar): string {
  if (radar.limit === undefined) return t('radar.alert.body').replace('{via}', radar.via)
  return t('radar.alert.bodyLimit')
    .replace('{via}', radar.via)
    .replace('{limit}', formatNumber(radar.limit))
}
