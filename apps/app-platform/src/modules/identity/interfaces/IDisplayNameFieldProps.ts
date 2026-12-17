import type { Language } from "@fundusstack/module-sdk";

/** Props of `DisplayNameField`. */
export interface IDisplayNameFieldProps {
  /** The language of the screen. */
  readonly language: Language;
  /** The name entered. */
  readonly value: string;
  /** Whether the field takes no input while the invitation is accepted. */
  readonly disabled: boolean;
  /** The name changed. */
  readonly onChange: (value: string) => void;
}
