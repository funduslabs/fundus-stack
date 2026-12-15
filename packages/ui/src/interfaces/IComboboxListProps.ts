import type { IComboboxProps } from "./IComboboxProps.ts";

/** Props of the searchable list of a `Combobox`. */
export interface IComboboxListProps extends Pick<
  IComboboxProps,
  "options" | "value" | "searchPlaceholder" | "emptyText"
> {
  /** The user chose an option. */
  readonly onSelect: (value: string) => void;
}
