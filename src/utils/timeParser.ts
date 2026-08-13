import type { TimeFormat } from '../types/jira'

const SECONDS_PER_HOUR = 60 * 60
const WORK_HOURS_PER_DAY = 8
const SECONDS_PER_WORK_DAY = WORK_HOURS_PER_DAY * SECONDS_PER_HOUR

export function parseJiraTimeToSeconds(value: string): number {
  const normalized = value.trim().toLowerCase()

  if (!normalized) {
    return 0
  }

  if (/^\d+([.,]\d+)?$/.test(normalized)) {
    return Number(normalized.replace(',', '.')) * SECONDS_PER_HOUR
  }

  const tokenPattern = /(\d+(?:[.,]\d+)?)\s*([wdhm])/g
  let total = 0
  let matched = false
  let match: RegExpExecArray | null

  while ((match = tokenPattern.exec(normalized)) !== null) {
    matched = true
    const amount = Number(match[1].replace(',', '.'))
    const unit = match[2]

    if (unit === 'w') total += amount * 5 * SECONDS_PER_WORK_DAY
    if (unit === 'd') total += amount * SECONDS_PER_WORK_DAY
    if (unit === 'h') total += amount * SECONDS_PER_HOUR
    if (unit === 'm') total += amount * 60
  }

  return matched ? total : Number.NaN
}

export function formatSeconds(seconds: number, format: TimeFormat = 'hours'): string {
  if (!seconds) {
    return ''
  }

  if (format === 'days') {
    return `${trimNumber(seconds / SECONDS_PER_WORK_DAY)}d`
  }

  return `${trimNumber(seconds / SECONDS_PER_HOUR)}h`
}

export function formatSecondsLong(seconds: number): string {
  if (!seconds) {
    return '0h'
  }

  const hours = Math.floor(seconds / SECONDS_PER_HOUR)
  const minutes = Math.round((seconds % SECONDS_PER_HOUR) / 60)

  if (minutes === 0) {
    return `${hours}h`
  }

  if (hours === 0) {
    return `${minutes}m`
  }

  return `${hours}h ${minutes}m`
}

function trimNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toFixed(2).replace(/0+$/, '').replace(/\.$/, '')
}
