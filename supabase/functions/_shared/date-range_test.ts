import { assertEquals, assertThrows } from "https://deno.land/std@0.224.0/assert/mod.ts"

import { InvalidDateRangeError, parseDateRange } from "./date-range.ts"

Deno.test("keeps an explicit range as sent, including a single day", () => {
  assertEquals(parseDateRange({ startDate: "2026-11-30", endDate: "2026-11-30" }), {
    startDate: "2026-11-30",
    endDate: "2026-11-30",
  })
})

Deno.test("rejects impossible, reversed, partial and too-old ranges", () => {
  for (const body of [
    { startDate: "2026-02-30", endDate: "2026-03-02" },
    { startDate: "2026-12-02", endDate: "2026-12-01" },
    { startDate: "2026-12-01" },
    { startDate: "yesterday", endDate: "today" },
    { startDate: "2015-08-13", endDate: "2026-12-01" },
    { days: "abc" },
    { days: 0 },
    { days: true },
    { days: [7] },
  ]) {
    assertThrows(() => parseDateRange(body), InvalidDateRangeError)
  }
})

Deno.test("accepts an end date up to today in Vilnius, not beyond", () => {
  const now = new Date("2026-11-30T22:30:00Z")
  const range = { startDate: "2026-12-01", endDate: "2026-12-01" }
  assertEquals(parseDateRange(range, now), range)
  assertThrows(
    () => parseDateRange({ ...range, endDate: "2026-12-02" }, now),
    InvalidDateRangeError,
  )
})

Deno.test("counts the old days form back from today in Vilnius", () => {
  // 22:30 UTC on Nov 30 is already Dec 1 in Vilnius (UTC+2).
  const now = new Date("2026-11-30T22:30:00Z")
  assertEquals(parseDateRange({ days: 7 }, now), {
    startDate: "2026-11-24",
    endDate: "2026-12-01",
  })
  assertEquals(parseDateRange({}, now).startDate, "2026-11-03")
})
