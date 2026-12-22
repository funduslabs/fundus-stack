import type { Ref } from "react";
import type { IComboboxOption } from "./IComboboxOption.ts";

/** Props of {@link Combobox}. */
export interface IComboboxProps {
  /** The options to choose from, in this order. */
  readonly options: readonly IComboboxOption[];
  /** The value of the chosen option, or `null` for none. */
  readonly value: string | null;
  /** Called with the value the user chose, or `null` once they cleared it. */
  readonly onValueChange: (value: string | null) => void;
  /** Shown while nothing is selected; "Select…" in the page's language by default. */
  readonly placeholder?: string;
  /** "Search…" in the page's language by default. */
  readonly searchPlaceholder?: string;
  /** Shown when nothing matches the search; "No results" in the page's language by default. */
  readonly emptyText?: string;
  /** Selecting the current option again clears the value. */
  readonly isClearable?: boolean;
  /** Disables the button. */
  readonly disabled?: boolean;
  /** The height of the button. */
  readonly size?: "sm" | "md" | "lg";
  /** Id of the button, e.g. for a `<label>`; a `Field` sets it. */
  readonly id?: string;
  /** Accessible name of the button when no label points to it. */
  readonly "aria-label"?: string;
  /** Ids of further texts that describe the button, before those of a `Field`. */
  readonly "aria-describedby"?: string | undefined;
  /** The button, e.g. to move the focus to it. */
  readonly ref?: Ref<HTMLButtonElement>;
  /** Classes of the button. */
  readonly className?: string;
}
