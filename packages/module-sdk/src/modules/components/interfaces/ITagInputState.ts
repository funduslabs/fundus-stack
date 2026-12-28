import type { ChangeEvent, KeyboardEvent } from "react";
import type { IComboboxOption } from "./IComboboxOption.ts";

/** The text, the suggestions and what changes them in a `TagInput`. */
export interface ITagInputState {
  /** The text as typed. */
  readonly search: string;
  /** Whether the suggestions are shown. */
  readonly isOpen: boolean;
  /** Shows or hides the suggestions. */
  readonly setIsOpen: (isOpen: boolean) => void;
  /** The options that match the text and are not chosen yet. */
  readonly matches: readonly IComboboxOption[];
  /** The index of the suggestion Enter chooses; `-1` for none. */
  readonly activeIndex: number;
  /** Makes a suggestion the one Enter chooses. */
  readonly setActiveIndex: (index: number) => void;
  /** Adds an option as a tag and empties the text. */
  readonly choose: (value: string) => void;
  /** Removes a tag. */
  readonly remove: (value: string) => void;
  /** Takes the text from the field. */
  readonly handleChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Moves through the suggestions, chooses one, or removes the last tag. */
  readonly handleKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  /** Shows the suggestions. */
  readonly handleClick: () => void;
  /** Hides the suggestions and drops the text once the field loses the focus. */
  readonly handleBlur: () => void;
}
