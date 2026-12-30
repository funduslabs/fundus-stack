import { ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import { type JSX, useState } from "react";
import { DayPicker } from "react-day-picker";
import { DATE_PICKER_CLASSES } from "../constants/DATE_PICKER_CLASSES.ts";
import { DATE_PICKER_YEARS_AHEAD } from "../constants/DATE_PICKER_YEARS_AHEAD.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDatePickerCalendarProps } from "../interfaces/IDatePickerCalendarProps.ts";
import type { IDatePickerChevronProps } from "../interfaces/IDatePickerChevronProps.ts";
import { calendarLocaleOf } from "../services/calendarLocaleOf.ts";
import { dateOfDay } from "../services/dateOfDay.ts";
import { dayOfDate } from "../services/dayOfDate.ts";

/** The arrows of the calendar: to the previous and next month, and at the lists of months and years. */
function DatePickerChevron({ orientation }: IDatePickerChevronProps): JSX.Element {
  if (orientation === "left") return <ChevronLeft aria-hidden="true" className="size-4" />;
  if (orientation === "right") return <ChevronRight aria-hidden="true" className="size-4" />;
  return <ChevronDown aria-hidden="true" />;
}

/**
 * The calendar of a `DatePicker`: one month of days, with lists to jump to a month and a year.
 *
 * @param props See {@link IDatePickerCalendarProps}.
 * @returns The calendar, with the focus on the chosen day or today.
 */
export function DatePickerCalendar({ value, min, onSelect }: IDatePickerCalendarProps): JSX.Element {
  const { language } = useUiTranslation();
  const [lastMonth] = useState(() => new Date(new Date().getFullYear() + DATE_PICKER_YEARS_AHEAD, 11));
  const selected = dateOfDay(value);
  const first = dateOfDay(min);
  function handleSelect(date: Date): void {
    onSelect(dayOfDate(date));
  }
  return (
    <DayPicker
      mode="single"
      required
      // The user just opened the calendar: the focus moves to its days (ARIA APG pattern of a date picker).
      // oxlint-disable-next-line jsx-a11y/no-autofocus
      autoFocus
      fixedWeeks
      showOutsideDays
      captionLayout="dropdown"
      navLayout="around"
      locale={calendarLocaleOf(language)}
      selected={selected}
      onSelect={handleSelect}
      {...(selected === undefined ? {} : { defaultMonth: selected })}
      startMonth={first}
      endMonth={lastMonth}
      disabled={first === undefined ? undefined : { before: first }}
      classNames={DATE_PICKER_CLASSES}
      components={{ Chevron: DatePickerChevron }}
    />
  );
}
