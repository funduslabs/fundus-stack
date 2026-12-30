import { Calendar } from "lucide-react";
import { type JSX, useId, useState } from "react";
import { COMBOBOX_TRIGGER_CLASSES } from "../constants/COMBOBOX_TRIGGER_CLASSES.ts";
import { useFieldControl } from "../hooks/useFieldControl.ts";
import { useUiTranslation } from "../hooks/useUiTranslation.ts";
import type { IDatePickerProps } from "../interfaces/IDatePickerProps.ts";
import { cn } from "../services/cn.ts";
import { dateOfDay } from "../services/dateOfDay.ts";
import { fieldBoxVariants } from "../services/fieldBoxVariants.ts";
import { Button } from "./Button.tsx";
import { DatePickerCalendar } from "./DatePickerCalendar.tsx";
import { Popover, PopoverContent, PopoverTrigger } from "./Popover.tsx";

/** Leaves the focus to the calendar, which puts it on the chosen day and not on its first button. */
function handleOpenAutoFocus(event: Event): void {
  event.preventDefault();
}

/** The button of a `DatePicker`, showing the chosen day in the page's language. */
function DatePickerTrigger(props: IDatePickerProps): JSX.Element {
  const { value, placeholder, size, "aria-label": ariaLabel, className } = props;
  const t = useUiTranslation();
  const ownId = useId();
  const {
    labelId,
    required: _required,
    ...control
  } = useFieldControl({
    id: props.id,
    disabled: props.disabled,
  });
  const date = dateOfDay(value);
  const name = ariaLabel === undefined ? labelId : `${ownId}-name`;
  return (
    <PopoverTrigger
      type="button"
      data-slot="date-picker-trigger"
      className={cn(fieldBoxVariants({ size }), COMBOBOX_TRIGGER_CLASSES, className)}
      {...control}
      aria-labelledby={[name, `${ownId}-value`].filter(Boolean).join(" ")}
    >
      {ariaLabel !== undefined && (
        <span id={`${ownId}-name`} className="sr-only">
          {ariaLabel}
        </span>
      )}
      <span id={`${ownId}-value`} className={cn("truncate", date === undefined && "text-fg-muted")}>
        {date === undefined
          ? (placeholder ?? t.fixed("datePicker.placeholder"))
          : new Intl.DateTimeFormat(t.language, { dateStyle: "medium" }).format(date)}
      </span>
      <Calendar className="shrink-0 text-fg-subtle" aria-hidden="true" />
    </PopoverTrigger>
  );
}

/**
 * Picks a day from a calendar. Use inside a `Field` for label and errors.
 *
 * @param props See {@link IDatePickerProps}.
 * @returns The button and, while open, the calendar in a popover.
 */
export function DatePicker(props: IDatePickerProps): JSX.Element {
  const { value, onValueChange, min, isClearable = false } = props;
  const t = useUiTranslation();
  const [isOpen, setIsOpen] = useState(false);
  function handleSelect(day: string): void {
    onValueChange(day);
    setIsOpen(false);
  }
  function handleClear(): void {
    handleSelect("");
  }
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <DatePickerTrigger {...props} />
      <PopoverContent
        aria-label={t("datePicker.calendar")}
        align="start"
        sideOffset={4}
        onOpenAutoFocus={handleOpenAutoFocus}
        className="w-auto p-3"
      >
        <DatePickerCalendar value={value} onSelect={handleSelect} {...(min === undefined ? {} : { min })} />
        {isClearable && value !== "" && (
          <Button size="sm" variant="ghost" className="mt-2 w-full" onClick={handleClear}>
            {t.fixed("datePicker.clear")}
          </Button>
        )}
      </PopoverContent>
    </Popover>
  );
}
