// @vitest-environment jsdom
import { renderDetail } from '../src/ui/detail'
import type { Station } from '../src/core/station'

const station = (id: string, schedule: string): Station => ({
  id,
  brand: 'REPSOL',
  name: 'REPSOL',
  pos: { lat: 40, lon: -3 },
  address: 'Calle X',
  town: 'Madrid',
  schedule,
  prices: { gasoleoA: 1.5 },
})

// Wednesday 2026-01-07, 23:00 local.
const lateWednesday = new Date(2026, 0, 7, 23, 0)
describe('schedule status in the detail card', () => {
  it('keeps the raw text and adds the derived state', () => {
    const el = document.createElement('div')
    renderDetail(el, station('closed', 'L-D: 06:00-22:00'), lateWednesday)
    const line = el.querySelector('.station-detail__schedule')
    expect(line?.textContent).toContain('L-D: 06:00-22:00')
    expect(
      line?.querySelector('.station-detail__schedule-status')?.getAttribute('data-schedule'),
    ).toBe('closed')
  })

  it('marks an open station open', () => {
    const el = document.createElement('div')
    renderDetail(el, station('open', 'L-D: 24H'), lateWednesday)
    expect(
      el.querySelector('.station-detail__schedule-status')?.getAttribute('data-schedule'),
    ).toBe('open')
  })

  it('shows the raw text with no state when it cannot be parsed', () => {
    const el = document.createElement('div')
    renderDetail(el, station('weird', 'a ratos'), lateWednesday)
    expect(el.querySelector('.station-detail__schedule')?.textContent).toContain('a ratos')
    expect(el.querySelector('.station-detail__schedule-status')).toBeNull()
  })
})
