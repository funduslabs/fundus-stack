import { type ReactNode } from "react";

/** One option of a `Combobox`. */
export interface IComboboxOption {
  /** Identifies the option; what `onValueChange` receives. */
  readonly value: string;
  /** The text of the option, shown in the list and the button. */
  readonly label: string;
  /** Extra words that should match the search, e.g. an email for a person. */
  readonly keywords?: readonly string[];
  /** Secondary text below the label. */
  readonly description?: string;
  /** Icon before the label. */
  readonly icon?: ReactNode;
  /** Shows the option but does not let the user choose it. */
  readonly disabled?: boolean;
}
