import type { IDatePickerProps } from "./IDatePickerProps.ts";

/** Props of the calendar of a `DatePicker`. */
export interface IDatePickerCalendarProps extends Pick<IDatePickerProps, "value" | "min"> {
  /** Called with the day the user chose, `YYYY-MM-DD`. */
  readonly onSelect: (value: string) => void;
}
