import type { ScheduleStatus } from '../core/schedule'

export function scheduleLabelKey(status: ScheduleStatus): string | undefined {
  switch (status) {
    case 'open':
      return 'schedule.open'
    case 'closed':
      return 'schedule.closed'
    case 'closing-soon':
      return 'schedule.closingSoon'
    case 'unknown':
      return undefined
  }
}

// Only the states worth interrupting for: more than half the feed is 24 h, so
// marking those "open" would put a label on most rows and mean nothing.
export function rowBadgeKey(status: ScheduleStatus): string | undefined {
  return status === 'closed' || status === 'closing-soon' ? scheduleLabelKey(status) : undefined
}
