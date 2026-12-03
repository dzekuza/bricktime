import { useState } from "react"
import { CalendarIcon } from "lucide-react"
import { enGB, lt } from "react-day-picker/locale"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  PRESET_IDS,
  fromPickerDate,
  getVilniusToday,
  resolvePeriod,
  toPickerDate,
  type Day,
  type Period,
} from "@/lib/date-range"
import {
  DATE_RANGE_COPY,
  describePeriod,
  type DateRangeLanguage,
} from "@/lib/date-range-copy"

/** The oldest day Google Analytics accepts; nothing here predates it. */
const FIRST_PICKABLE_DAY: Day = "2015-08-14"

interface DateRangeFilterProps {
  value: Period
  onChange: (period: Period) => void
  language?: DateRangeLanguage
}

export function DateRangeFilter({
  value,
  onChange,
  language = "en",
}: DateRangeFilterProps) {
  const copy = DATE_RANGE_COPY[language]
  const [isOpen, setIsOpen] = useState(false)
  const [draft, setDraft] = useState<{ from: Day; to: Day } | null>(null)
  // The first day of a range still being picked; a draft carried over from the
  // current filter is already complete, so it has none.
  const [anchor, setAnchor] = useState<Day | null>(null)
  const today = getVilniusToday()

  function handleOpenChange(open: boolean) {
    if (open) {
      const { from, to } = resolvePeriod(value, today)
      setDraft(from === null ? null : { from, to })
      setAnchor(null)
    }
    setIsOpen(open)
  }

  // A first click picks one day; the next stretches it into a range, and a click
  // after that starts over.
  function handleDayClick(date: Date) {
    const day = fromPickerDate(date)
    if (anchor === null) {
      setDraft({ from: day, to: day })
      setAnchor(day)
      return
    }
    setDraft(
      day < anchor ? { from: day, to: anchor } : { from: anchor, to: day }
    )
    setAnchor(null)
  }

  function handleSelect(period: Period) {
    onChange(period)
    setIsOpen(false)
  }

  return (
    <Popover open={isOpen} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className="shrink-0 font-normal"
          aria-label={`${copy.filterLabel}: ${describePeriod(value, language)}`}
        >
          <CalendarIcon />
          {describePeriod(value, language)}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="w-auto flex-col gap-0 p-0 sm:flex-row"
        align="end"
      >
        <div className="grid grid-cols-2 content-start gap-1 border-b p-2 sm:grid-cols-1 sm:border-r sm:border-b-0">
          {PRESET_IDS.map((preset) => (
            <Button
              key={preset}
              variant={value.preset === preset ? "secondary" : "ghost"}
              size="sm"
              className="justify-start"
              aria-pressed={value.preset === preset}
              onClick={() => handleSelect({ preset })}
            >
              {copy.presets[preset]}
            </Button>
          ))}
        </div>
        <div className="flex flex-col">
          <Calendar
            mode="range"
            locale={language === "lt" ? lt : enGB}
            weekStartsOn={1}
            today={toPickerDate(today)}
            defaultMonth={toPickerDate(draft?.to ?? today)}
            startMonth={toPickerDate(FIRST_PICKABLE_DAY)}
            endMonth={toPickerDate(today)}
            disabled={{
              before: toPickerDate(FIRST_PICKABLE_DAY),
              after: toPickerDate(today),
            }}
            selected={
              draft
                ? { from: toPickerDate(draft.from), to: toPickerDate(draft.to) }
                : undefined
            }
            onSelect={(_range, clicked) => handleDayClick(clicked)}
            captionLayout="dropdown"
            className="mx-auto"
          />
          <div className="flex items-center justify-between gap-3 border-t p-3">
            <p className="w-48 text-xs text-muted-foreground">
              {draft
                ? describePeriod({ preset: "custom", ...draft }, language)
                : copy.pickHint}
              <br />
              {copy.timeZoneNote}
            </p>
            <Button
              size="sm"
              disabled={!draft}
              onClick={() =>
                draft && handleSelect({ preset: "custom", ...draft })
              }
            >
              {copy.apply}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
