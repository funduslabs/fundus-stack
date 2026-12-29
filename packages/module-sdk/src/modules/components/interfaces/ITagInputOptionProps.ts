import type { IComboboxOption } from "./IComboboxOption.ts";

/** Props of one suggestion of a `TagInput`. */
export interface ITagInputOptionProps {
  /** The id of its element. */
  readonly id: string;
  /** The option. */
  readonly option: IComboboxOption;
  /** Its place among the suggestions. */
  readonly index: number;
  /** Whether Enter chooses it. */
  readonly isActive: boolean;
  /** The pointer moved over it. */
  readonly onActivate: (index: number) => void;
  /** The user clicked on it. */
  readonly onChoose: (value: string) => void;
}
