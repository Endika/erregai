import { formatDistance, formatNumber } from '../i18n/format'

export interface SelectOption {
  value: string
  label: string
}

// A value saved before the fixed choices existed stays listed, so the control
// shows what the app is actually using until the user picks another.
export function numberOptions(
  choices: readonly number[],
  current: number,
  unit: string,
): SelectOption[] {
  const values = choices.includes(current) ? choices : [...choices, current].sort((a, b) => a - b)
  return values.map((n) => ({ value: String(n), label: `${formatNumber(n)} ${unit}` }))
}

export function metersOptions(values: readonly number[]): SelectOption[] {
  return values.map((m) => ({
    value: String(m),
    label: m % 1000 === 0 ? `${formatNumber(m / 1000)} km` : formatDistance(m / 1000),
  }))
}
