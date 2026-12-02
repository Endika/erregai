import type { ScheduleStatus } from '../core/schedule'

const LABEL_KEYS: Partial<Record<ScheduleStatus, string>> = {
  open: 'schedule.open',
  closed: 'schedule.closed',
  'closing-soon': 'schedule.closingSoon',
}

export function scheduleLabelKey(status: ScheduleStatus): string | undefined {
  return LABEL_KEYS[status]
}

// Only the states worth interrupting for: more than half the feed is 24 h, so
// marking those "open" would put a label on most rows and mean nothing.
export function rowBadgeKey(status: ScheduleStatus): string | undefined {
  return status === 'closed' || status === 'closing-soon' ? scheduleLabelKey(status) : undefined
}
