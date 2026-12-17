import type { Language } from "@fundusstack/module-sdk";

/** The props of `OrganizationLocaleField`. */
export interface IOrganizationLocaleFieldProps {
  /** The language chosen. */
  readonly value: Language;
  /** Whether the user may change it. */
  readonly canEdit: boolean;
  /** Takes the language chosen. */
  readonly onChange: (language: Language) => void;
}
