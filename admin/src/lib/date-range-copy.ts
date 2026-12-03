import type { Day, Period, PresetId } from "@/lib/date-range"

export type DateRangeLanguage = "en" | "lt"

export const DATE_RANGE_COPY: Record<
  DateRangeLanguage,
  {
    filterLabel: string
    apply: string
    pickHint: string
    timeZoneNote: string
    presets: Record<PresetId, string>
  }
> = {
  en: {
    filterLabel: "Date range",
    apply: "Apply",
    pickHint: "Click a day, then a second one for a range.",
    timeZoneNote: "Days use Vilnius time (Europe/Vilnius).",
    presets: {
      today: "Today",
      "7d": "Last 7 days",
      "28d": "Last 28 days",
      "30d": "Last 30 days",
      "90d": "Last 90 days",
      month: "This month",
      all: "All time",
    },
  },
  lt: {
    filterLabel: "Laikotarpis",
    apply: "Taikyti",
    pickHint: "Spauskite dieną, o intervalui – ir antrą.",
    timeZoneNote: "Dienos pagal Vilniaus laiką.",
    presets: {
      today: "Šiandien",
      "7d": "Paskutinės 7 d.",
      "28d": "Paskutinės 28 d.",
      "30d": "Paskutinės 30 d.",
      "90d": "Paskutinės 90 d.",
      month: "Šis mėnuo",
      all: "Visas laikas",
    },
  },
}

export function describePeriod(
  period: Period,
  language: DateRangeLanguage
): string {
  if (period.preset !== "custom")
    return DATE_RANGE_COPY[language].presets[period.preset]
  const format = (day: Day) =>
    new Date(`${day}T00:00:00Z`).toLocaleDateString(
      language === "lt" ? "lt-LT" : "en-GB",
      { timeZone: "UTC", year: "numeric", month: "short", day: "numeric" }
    )
  return period.from === period.to
    ? format(period.from)
    : `${format(period.from)} – ${format(period.to)}`
}
