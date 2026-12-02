import type { PaneView } from '../app/pane-view'
import { t } from '../i18n'

export function paneLabel(view: PaneView, radarCount: number): string {
  return view === 'stations'
    ? t('nav.stations')
    : t('pane.radars').replace('{count}', String(radarCount))
}
