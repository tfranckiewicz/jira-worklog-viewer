import { toDateKey } from "../utils/dateUtils"

export type DatePreset =
  | "today"
  | "yesterday"
  | "thisWeek"
  | "lastWeek"
  | "thisMonth"
  | "lastMonth"
  | "last7"
  | "last30"
  | "custom"

export const DATE_PRESETS: DatePreset[] = [
  "today",
  "yesterday",
  "thisWeek",
  "lastWeek",
  "thisMonth",
  "lastMonth",
  "last7",
  "last30",
  "custom",
]

/**
 * Computes the {from, to} range for a quick date preset, relative to today.
 * Returns null for "custom" — the caller should keep whatever from/to the
 * user already has in that case. Weeks start on Monday, matching the rest
 * of the app (see utils/dateUtils.ts).
 */
export function resolveDatePreset(preset: DatePreset): { from: string; to: string } | null {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const from = new Date(today)
  const to = new Date(today)
  const isoDayOfWeek = today.getDay() || 7 // Monday=1 ... Sunday=7

  switch (preset) {
    case "today":
      break
    case "yesterday":
      from.setDate(today.getDate() - 1)
      to.setDate(today.getDate() - 1)
      break
    case "thisWeek":
      from.setDate(today.getDate() - isoDayOfWeek + 1)
      break
    case "lastWeek":
      from.setDate(today.getDate() - isoDayOfWeek - 6)
      to.setDate(today.getDate() - isoDayOfWeek)
      break
    case "thisMonth":
      from.setFullYear(today.getFullYear(), today.getMonth(), 1)
      break
    case "lastMonth":
      from.setFullYear(today.getFullYear(), today.getMonth() - 1, 1)
      to.setFullYear(today.getFullYear(), today.getMonth(), 0)
      break
    case "last7":
      from.setDate(today.getDate() - 6)
      break
    case "last30":
      from.setDate(today.getDate() - 29)
      break
    default:
      return null
  }

  return { from: toDateKey(from), to: toDateKey(to) }
}
