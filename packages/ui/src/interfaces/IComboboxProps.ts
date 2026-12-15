import type { IComboboxOption } from "./IComboboxOption.ts";

export interface IComboboxProps {
  options: readonly IComboboxOption[];
  value: string | null;
  onValueChange: (value: string | null) => void;
  /** Shown while nothing is selected; "Select…" in the page's language by default. */
  placeholder?: string;
  /** "Search…" in the page's language by default. */
  searchPlaceholder?: string;
  /** Shown when nothing matches the search; "No results" in the page's language by default. */
  emptyText?: string;
  /** Selecting the current option again clears the value. */
  isClearable?: boolean;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
  id?: string;
  "aria-label"?: string;
  className?: string;
}
