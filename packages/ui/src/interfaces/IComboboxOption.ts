import { type ReactNode } from "react";

export interface IComboboxOption {
  readonly value: string;
  readonly label: string;
  /** Extra words that should match the search, e.g. an email for a person. */
  readonly keywords?: readonly string[];
  readonly description?: string;
  readonly icon?: ReactNode;
  readonly disabled?: boolean;
}
