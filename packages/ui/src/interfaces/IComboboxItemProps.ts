import type { IComboboxOption } from "./IComboboxOption.ts";

/** Props of one option in the list of a `Combobox`. */
export interface IComboboxItemProps {
  /** The option. */
  readonly option: IComboboxOption;
  /** Whether the option is the selected one. */
  readonly isSelected: boolean;
  /** The user chose the option. */
  readonly onSelect: (value: string) => void;
}
