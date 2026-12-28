import type { IComboboxOption } from "./IComboboxOption.ts";

/** Props of a chosen option of a `TagInput`. */
export interface ITagInputTagProps {
  /** The option. */
  readonly option: IComboboxOption;
  /** Whether it cannot be removed. */
  readonly isDisabled: boolean;
  /** The user removed the option. */
  readonly onRemove: (value: string) => void;
}
