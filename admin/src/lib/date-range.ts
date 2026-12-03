import { fromZonedParts, toZonedParts } from "@/lib/vilnius-time"

/** A calendar day in Vilnius, `YYYY-MM-DD`. */
export type Day = string

export type PresetId = "today" | "7d" | "28d" | "30d" | "90d" | "month" | "all"

export type Period =
  | { preset: PresetId }
  | { preset: "custom"; from: Day; to: Day }

/** Both ends inclusive. `from` is null for all time. */
export type DayRange = { from: Day | null; to: Day }

export const PRESET_IDS: PresetId[] = [
  "today",
  "7d",
  "28d",
  "30d",
  "90d",
  "month",
  "all",
]

const PRESET_DAYS = { today: 1, "7d": 7, "28d": 28, "30d": 30, "90d": 90 }

export function getVilniusToday(): Day {
  return toDay(toZonedParts(new Date().toISOString()))
}

export function resolvePeriod(period: Period, today: Day): DayRange {
  if (period.preset === "custom") return { from: period.from, to: period.to }
  if (period.preset === "all") return { from: null, to: today }
  if (period.preset === "month")
    return { from: `${today.slice(0, 8)}01`, to: today }
  return { from: addDays(today, 1 - PRESET_DAYS[period.preset]), to: today }
}

/**
 * The instants bounding a range, for timestamp columns: `gte` the Vilnius
 * midnight that opens `from`, `lt` the one that closes `to`.
 */
export function toInstantBounds({ from, to }: DayRange) {
  return {
    gte: from === null ? null : toVilniusMidnight(from),
    lt: toVilniusMidnight(addDays(to, 1)),
  }
}

/** A local `Date` showing the same calendar day, for the day picker. */
export function toPickerDate(day: Day): Date {
  const [year, month, date] = day.split("-").map(Number)
  return new Date(year, month - 1, date)
}

export function fromPickerDate(date: Date): Day {
  return toDay({
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
  })
}

function addDays(day: Day, count: number): Day {
  const date = new Date(`${day}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + count)
  return date.toISOString().slice(0, 10)
}

function toVilniusMidnight(day: Day): string {
  const [year, month, date] = day.split("-").map(Number)
  return fromZonedParts({ year, month, day: date, hour: 0, minute: 0 })
}

function toDay({
  year,
  month,
  day,
}: {
  year: number
  month: number
  day: number
}): Day {
  const pad = (n: number) => String(n).padStart(2, "0")
  return `${year}-${pad(month)}-${pad(day)}`
}
