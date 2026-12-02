import { rowBadgeKey, scheduleLabelKey } from '../src/ui/schedule-label'

describe('scheduleLabelKey', () => {
  it('names each known state and nothing for an unknown one', () => {
    expect(scheduleLabelKey('open')).toBe('schedule.open')
    expect(scheduleLabelKey('closed')).toBe('schedule.closed')
    expect(scheduleLabelKey('closing-soon')).toBe('schedule.closingSoon')
    expect(scheduleLabelKey('unknown')).toBeUndefined()
  })
})

describe('rowBadgeKey', () => {
  it('badges only the states worth interrupting for', () => {
    expect(rowBadgeKey('closed')).toBe('schedule.closed')
    expect(rowBadgeKey('closing-soon')).toBe('schedule.closingSoon')
    expect(rowBadgeKey('open')).toBeUndefined()
    expect(rowBadgeKey('unknown')).toBeUndefined()
  })
})
