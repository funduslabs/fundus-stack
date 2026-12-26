import type { IMfaMode } from "./IMfaMode.ts";

/** Props of `MfaCodeField`. */
export interface IMfaCodeFieldProps {
  /** Which code the field asks for. */
  readonly mode: IMfaMode;
  /** The code entered so far. */
  readonly value: string;
  /** The user typed or pasted. */
  readonly onChange: (value: string) => void;
  /** A request is in progress; the field is disabled. */
  readonly isPending: boolean;
}
