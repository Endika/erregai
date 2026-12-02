import { parseSchedule, parseOsmHours, scheduleStatus } from '../src/core/schedule'
import fixture from './fixtures/horarios.json'
import osmFixture from './fixtures/osm-hours.json'

// 2026-01-05 is a Monday, so dayIdx maps 0..6 onto Monday..Sunday.
const at = (dayIdx: number, hours: number, mins = 0): Date =>
  new Date(2026, 0, 5 + dayIdx, hours, mins)
const status = (raw: string, when: Date): string => scheduleStatus(parseSchedule(raw), when)

const MON = 0,
  TUE = 1,
  WED = 2,
  SAT = 5,
  SUN = 6

describe('parseSchedule', () => {
  it('parses every distinct Horario value in the real Ministerio sample', () => {
    const failures = fixture.filter((entry) => parseSchedule(entry.raw) === undefined)
    expect(failures.map((f) => f.raw)).toEqual([])
    expect(fixture.length).toBeGreaterThan(300)
  })

  it('returns undefined for empty and unrecognised input', () => {
    for (const raw of [
      '',
      '   ',
      'sunrise-sunset',
      'L-D',
      'Lunes de 9 a 5',
      'Z: 24H',
      'L-D: 25:00-26:00',
    ]) {
      expect(parseSchedule(raw)).toBeUndefined()
    }
  })

  it('reads the days as sorted indexes, wrapping the week and tolerating spaces and case', () => {
    const days = (raw: string) => parseSchedule(raw)![0].days
    expect(days('S-L: 08:00-10:00')).toEqual([0, 5, 6])
    expect(days('D-L: 08:00-10:00')).toEqual([0, 6])
    expect(days('M-V: 08:00-10:00')).toEqual([1, 2, 3, 4])
    expect(days('l - v : 08:00-10:00')).toEqual([0, 1, 2, 3, 4])
    expect(days('V , L: 08:00-10:00')).toEqual([0, 4])
  })

  it('reads the times, with a single H24 range, a second range and stray whitespace', () => {
    expect(parseSchedule('L-D: 24H')![0]).toMatchObject({ from: 0, to: 1440 })
    expect(parseSchedule('L: 08:00-10:00 y 16:00-18:30 ')!.map((r) => [r.from, r.to])).toEqual([
      [480, 600],
      [960, 1110],
    ])
    expect(parseSchedule('L: 08:00-24:00')![0].to).toBe(1440)
  })

  it('tolerates spacing around dashes, commas and the colon', () => {
    const days = (raw: string) => parseSchedule(raw)![0].days
    expect(days('L, M-X: 08:00-14:00')).toEqual([0, 1, 2])
    expect(days('L, M - X: 08:00-14:00')).toEqual([0, 1, 2])
    expect(parseSchedule('L:08:00-10:00')).toHaveLength(1)
    expect(parseSchedule('L:  08:00-10:00')).toHaveLength(1)
    expect(parseSchedule('L-V: 08:00 - 14:00')).toHaveLength(1)
  })

  it.each(['xx L: 24H', 'L: 24H\nxx', 'L: x08:00-10:00', 'L, M-1: 08:00-10:00'])(
    'rejects %j',
    (raw) => {
      expect(parseSchedule(raw)).toBeUndefined()
    },
  )

  it('accepts a trailing or blank segment but not an empty schedule', () => {
    expect(parseSchedule('L-V: 08:00-10:00;')).toHaveLength(1)
    expect(parseSchedule('L-V: 08:00-10:00; ')).toHaveLength(1)
    expect(parseSchedule(';')).toBeUndefined()
  })

  it.each([
    'L: 24HX',
    'L: X24H',
    'L: 25:00-10:00',
    'L: 10:00-25:00',
    'L: 10:60-12:00',
    'L: 10:00-12:75',
    'L: 24:01-12:00',
    'L: 08:00-10:00 y',
    'L: 08:00-10:00 y 16:00',
  ])('rejects %s', (raw) => {
    expect(parseSchedule(raw)).toBeUndefined()
  })

  it('rejects the whole schedule when any single segment is unparseable', () => {
    expect(parseSchedule('L-V: 06:00-22:00; S-D: cuando toque')).toBeUndefined()
  })
})

describe('scheduleStatus', () => {
  it('treats 24H every day as always open, including across midnight', () => {
    expect(status('L-D: 24H', at(WED, 3))).toBe('open')
    expect(status('L-D: 24H', at(SUN, 23, 30))).toBe('open')
  })

  it('resolves a plain daily range', () => {
    expect(status('L-D: 06:00-22:00', at(WED, 5))).toBe('closed')
    expect(status('L-D: 06:00-22:00', at(WED, 12))).toBe('open')
    expect(status('L-D: 06:00-22:00', at(WED, 21, 30))).toBe('closing-soon')
  })

  it('handles ranges that cross midnight', () => {
    expect(status('L: 22:00-06:00', at(TUE, 2))).toBe('open')
    expect(status('L: 22:00-06:00', at(TUE, 7))).toBe('closed')
  })

  it('wraps a Sunday night range onto Monday morning', () => {
    expect(status('D: 22:00-06:00', at(MON, 2))).toBe('open')
  })

  it('applies per-segment days', () => {
    const raw = 'L-V: 06:00-22:00; S-D: 08:00-22:00'
    expect(status(raw, at(SAT, 6, 30))).toBe('closed')
    expect(status(raw, at(SAT, 9))).toBe('open')
    expect(status(raw, at(WED, 6, 30))).toBe('open')
  })

  it('applies day lists', () => {
    const raw = 'L,X,V: 09:00-13:00'
    expect(status(raw, at(WED, 10))).toBe('open')
    expect(status(raw, at(TUE, 10))).toBe('closed')
  })

  it('applies split ranges joined by "y"', () => {
    const raw = 'L-V: 09:00-13:00 y 15:00-18:00'
    expect(status(raw, at(WED, 14))).toBe('closed')
    expect(status(raw, at(WED, 16))).toBe('open')
  })

  it('reports unknown for a single day marked 24H, which is bad data rather than a Monday-only station', () => {
    expect(status('L: 24H', at(MON, 12))).toBe('unknown')
    expect(status('L: 24H', at(WED, 12))).toBe('unknown')
  })

  it('trusts a single day that is not all day, or that has one more range beside the 24H', () => {
    expect(status('L: 00:00-10:00', at(MON, 5))).toBe('open')
    expect(status('L: 08:00-24:00', at(MON, 12))).toBe('open')
    expect(status('L: 24H y 08:00-10:00', at(MON, 12))).toBe('open')
  })

  it('includes the minute a range opens and excludes the one it closes', () => {
    expect(status('L-D: 06:00-22:00', at(WED, 5, 59))).toBe('closed')
    expect(status('L-D: 06:00-22:00', at(WED, 6))).toBe('open')
    expect(status('L-D: 06:00-22:00', at(WED, 21, 59))).toBe('closing-soon')
    expect(status('L-D: 06:00-22:00', at(WED, 22))).toBe('closed')
  })

  it('is closing soon only below an hour to go', () => {
    expect(status('L-D: 06:00-22:00', at(WED, 21, 1))).toBe('closing-soon')
    expect(status('L-D: 06:00-22:00', at(WED, 21))).toBe('open')
  })

  it('treats a range whose end equals its start as the whole day', () => {
    expect(status('L-D: 08:00-08:00', at(WED, 12))).toBe('open')
  })

  it('has no opinion on an empty range', () => {
    expect(status('L-V: 24:00-00:00', at(WED, 12))).toBe('unknown')
  })

  it('merges ranges that overlap or touch before judging the closing time', () => {
    expect(status('L-D: 08:00-12:00 y 10:00-14:00', at(WED, 11, 30))).toBe('open')
    expect(status('L-D: 08:00-12:00 y 12:00-14:00', at(WED, 11, 30))).toBe('open')
    expect(status('L-D: 08:00-18:00 y 10:00-12:00', at(WED, 14))).toBe('open')
  })

  it('carries Sunday night into Monday when judging the closing time', () => {
    expect(status('D: 22:00-00:30', at(SUN, 22, 30))).toBe('open')
    expect(status('D: 22:00-00:30', at(SUN, 23))).toBe('open')
    expect(status('D: 22:00-00:30', at(SUN, 23, 45))).toBe('closing-soon')
    expect(status('D: 22:00-00:30', at(MON, 0, 15))).toBe('closing-soon')
  })

  it('does not carry the end of Sunday into a Monday that opens later', () => {
    expect(status('D: 22:00-24:00; L: 08:00-10:00', at(SUN, 23, 30))).toBe('closing-soon')
  })

  it('does not add Monday morning to a block that ends before the week does', () => {
    expect(status('L-D: 00:00-02:00', at(TUE, 1, 30))).toBe('closing-soon')
  })

  it('reports unknown when there is nothing to go on', () => {
    expect(scheduleStatus(undefined, at(MON, 12))).toBe('unknown')
    expect(scheduleStatus([], at(MON, 12))).toBe('unknown')
  })
})

const osmStatus = (raw: string, when: Date): string => scheduleStatus(parseOsmHours(raw), when)

describe('parseOsmHours', () => {
  // The one value left out is `24/7; Jun 15-Sep 15 07:30-22:30 off`: a seasonal
  // override we cannot model, and claiming 24/7 through August would be wrong.
  const SEASONAL = '24/7; Jun 15-Sep 15 07:30-22:30 off'

  it('parses every opening_hours value in the shipped dataset bar the seasonal one', () => {
    const failures = osmFixture.filter((e) => parseOsmHours(e.raw) === undefined).map((e) => e.raw)
    expect(failures).toEqual([SEASONAL])
    expect(osmFixture.length).toBe(38)
  })

  it('treats 24/7 as always open', () => {
    expect(osmStatus('24/7', at(SUN, 4))).toBe('open')
    expect(osmStatus('00:00-24:00', at(SUN, 4))).toBe('open')
  })

  it('applies a plain weekday range', () => {
    expect(osmStatus('Mo-Su 07:00-23:00', at(WED, 23, 30))).toBe('closed')
    expect(osmStatus('Mo-Su 07:00-23:00', at(WED, 12))).toBe('open')
  })

  it('ignores the public-holiday marker in a day list', () => {
    expect(osmStatus('Mo-Su,PH 07:00-22:00', at(WED, 12))).toBe('open')
    expect(osmStatus('PH,Mo-Su 08:00-16:00', at(WED, 12))).toBe('open')
  })

  it('reads "off" as a closure rather than a parse failure', () => {
    const raw = 'Mo-Fr 06:00-21:00; Sa 09:00-15:00; Su off'
    expect(parseOsmHours(raw)).toBeDefined()
    expect(osmStatus(raw, at(SUN, 12))).toBe('closed')
    expect(osmStatus(raw, at(SAT, 12))).toBe('open')
  })

  it('handles day lists, wrapping ranges and several ranges per day', () => {
    expect(osmStatus('Mo-Fr 07:00-19:00; Sa,Su 08:00-14:00', at(SAT, 9))).toBe('open')
    expect(osmStatus('Fr-We 06:00-18:00', at(MON, 10))).toBe('open')
    expect(osmStatus('Mo-Su 13:00-16:30,19:30-23:30', at(WED, 18))).toBe('closed')
    expect(osmStatus('Mo-Su 13:00-16:30,19:30-23:30', at(WED, 20))).toBe('open')
  })

  it("crosses midnight, carrying the previous day's block into the small hours", () => {
    // Tuesday's block runs until 00:30 on Wednesday, so at 00:15 it is still
    // serving — and, being 15 minutes from closing, worth warning about.
    expect(osmStatus('Tu-Su 07:00-00:30', at(WED, 0, 15))).toBe('closing-soon')
    expect(osmStatus('Tu-Su 07:00-00:30', at(WED, 22))).toBe('open')
    expect(osmStatus('Tu-Su 07:00-00:30', at(MON, 12))).toBe('closed')
  })

  it('reads days with spaces, in any case, and several ranges after a comma and a space', () => {
    expect(parseOsmHours('mo - fr , Su 07:00-12:00, 14:00-18:00')!.map((r) => r.days)).toEqual([
      [0, 1, 2, 3, 4, 6],
      [0, 1, 2, 3, 4, 6],
    ])
    expect(parseOsmHours('Mo-Fr 07:00-12:00, 14:00-18:00')).toHaveLength(2)
  })

  it('takes a whole week from a bare time range and ignores surrounding blanks', () => {
    expect(parseOsmHours(' 24/7 ')![0].days).toEqual([0, 1, 2, 3, 4, 5, 6])
    expect(parseOsmHours('07:00-12:00;')).toHaveLength(1)
    expect(parseOsmHours('07:00-12:00; ')).toHaveLength(1)
    expect(parseOsmHours('Mo 07:00-12:00; ; Tu 08:00-10:00')).toHaveLength(2)
  })

  it('tolerates spacing around dashes and between the days and the times', () => {
    expect(parseOsmHours('Mo, Tu - Fr 08:00-12:00')![0].days).toEqual([0, 1, 2, 3, 4])
    expect(parseOsmHours('Mo-Fr  08:00-10:00')).toHaveLength(1)
    expect(parseOsmHours('Tu 08:00-10:00; Su  off')).toHaveLength(1)
    expect(parseOsmHours('Mo 08:00 - 10:00')).toHaveLength(1)
  })

  it('keeps the other segments when one is a closure', () => {
    expect(parseOsmHours('Tu 08:00-10:00; Su off')).toHaveLength(1)
  })

  it.each([
    'x24/7',
    '24/7x',
    'Xx 10:00-12:00',
    'Mo-Xx 10:00-12:00',
    'Tu 08:00-10:00; PH-Mo 10:00-12:00',
    'PH 10:00-12:00',
    'Su off',
    'Mo 07:00-12:00 off; Tu 08:00-10:00',
    'Tu 08:00-10:00; Mo off-ish',
    'Mo 25:00-10:00',
    'Mo 10:00-25:00',
    'Mo 10:00-12:00\nTu 10:00-12:00',
    ';',
  ])('refuses %j', (raw) => {
    expect(parseOsmHours(raw)).toBeUndefined()
  })

  it('refuses syntax it cannot model instead of guessing', () => {
    for (const raw of [SEASONAL, 'sunrise-sunset', 'Jan-Mar 09:00-17:00', 'Mo-Su 07:00', '']) {
      expect(parseOsmHours(raw)).toBeUndefined()
    }
  })
})
