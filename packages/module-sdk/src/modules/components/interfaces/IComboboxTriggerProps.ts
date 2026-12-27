import type { IComboboxProps } from "./IComboboxProps.ts";

/** Props of the button of a `Combobox`. */
export interface IComboboxTriggerProps extends Pick<
  IComboboxProps,
  | "options"
  | "value"
  | "placeholder"
  | "size"
  | "id"
  | "disabled"
  | "aria-label"
  | "aria-describedby"
  | "ref"
  | "className"
> {
  /** Whether the list is open. */
  readonly isOpen: boolean;
}
