import { type ReactNode } from "react";

export interface IComboboxOption {
  value: string;
  label: string;
  /** Extra words that should match the search, e.g. an email for a person. */
  keywords?: readonly string[];
  description?: string;
  icon?: ReactNode;
  disabled?: boolean;
}
