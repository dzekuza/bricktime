/** Calendar-day ranges for reports: `YYYY-MM-DD`, both ends inclusive. */

/** GA4's Data API rejects anything older. */
const EARLIEST_DATE = "2015-08-14"
const DEFAULT_DAYS = 28
const MAX_DAYS = 730

const todayFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Vilnius",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
})

export type DateRange = { startDate: string; endDate: string }

export class InvalidDateRangeError extends Error {}

/**
 * Reads `{ startDate, endDate }` from a request body. A body with neither is the
 * older `{ days }` form, counted back from today in Vilnius.
 */
export function parseDateRange(body: unknown, now = new Date()): DateRange {
  const { startDate, endDate, days } = (body ?? {}) as Record<string, unknown>
  const today = todayFormatter.format(now)

  if (startDate === undefined && endDate === undefined) {
    return lastDays(days ?? DEFAULT_DAYS, today)
  }
  if (!isCalendarDay(startDate) || !isCalendarDay(endDate)) {
    throw new InvalidDateRangeError("startDate and endDate must both be YYYY-MM-DD dates")
  }
  if (startDate > endDate) {
    throw new InvalidDateRangeError("startDate must not be after endDate")
  }
  if (startDate < EARLIEST_DATE) {
    throw new InvalidDateRangeError(`startDate must not be before ${EARLIEST_DATE}`)
  }
  if (endDate > today) {
    throw new InvalidDateRangeError("endDate must not be after today")
  }
  return { startDate, endDate }
}

function lastDays(days: unknown, today: string): DateRange {
  // `Number` alone would read `true` as one day.
  const count = typeof days === "number" || typeof days === "string" ? Number(days) : NaN
  if (!Number.isInteger(count) || count < 1 || count > MAX_DAYS) {
    throw new InvalidDateRangeError(`days must be a whole number from 1 to ${MAX_DAYS}`)
  }
  const start = new Date(`${today}T00:00:00Z`)
  start.setUTCDate(start.getUTCDate() - count)
  return { startDate: start.toISOString().slice(0, 10), endDate: today }
}

function isCalendarDay(value: unknown): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  // Rolls 2026-02-30 over to March, so the round trip exposes impossible days.
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}
