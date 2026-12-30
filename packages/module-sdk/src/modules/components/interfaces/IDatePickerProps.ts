/** Props of {@link DatePicker}. */
export interface IDatePickerProps {
  /** The chosen day, `YYYY-MM-DD`, or empty for none. */
  readonly value: string;
  /** Called with the day the user chose, `YYYY-MM-DD`, or empty once they cleared it. */
  readonly onValueChange: (value: string) => void;
  /** The first day that can be chosen, `YYYY-MM-DD`; every day by default. */
  readonly min?: string;
  /** Shown while no day is chosen; "Pick a date" in the page's language by default. */
  readonly placeholder?: string;
  /** Offers to clear the chosen day. */
  readonly isClearable?: boolean;
  /** Disables the button. */
  readonly disabled?: boolean;
  /** The height of the button. */
  readonly size?: "sm" | "md" | "lg";
  /** Id of the button, e.g. for a `<label>`; a `Field` sets it. */
  readonly id?: string;
  /** Accessible name of the button when no label points to it; the chosen day is read after it. */
  readonly "aria-label"?: string;
  /** Classes of the button. */
  readonly className?: string;
}
