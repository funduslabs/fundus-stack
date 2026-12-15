import type { IComboboxOption } from "./IComboboxOption.ts";

export interface IComboboxProps {
  readonly options: readonly IComboboxOption[];
  readonly value: string | null;
  readonly onValueChange: (value: string | null) => void;
  /** Shown while nothing is selected; "Select…" in the page's language by default. */
  readonly placeholder?: string;
  /** "Search…" in the page's language by default. */
  readonly searchPlaceholder?: string;
  /** Shown when nothing matches the search; "No results" in the page's language by default. */
  readonly emptyText?: string;
  /** Selecting the current option again clears the value. */
  readonly isClearable?: boolean;
  readonly disabled?: boolean;
  readonly size?: "sm" | "md" | "lg";
  readonly id?: string;
  readonly "aria-label"?: string;
  readonly className?: string;
}
