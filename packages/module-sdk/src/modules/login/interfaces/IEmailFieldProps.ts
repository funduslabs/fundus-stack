import type { Ref } from "react";

/** Props of `EmailField`. */
export interface IEmailFieldProps {
  /** Receives the input. */
  readonly ref: Ref<HTMLInputElement>;
  /** The address entered so far. */
  readonly value: string;
  /** The user typed or pasted. */
  readonly onChange: (value: string) => void;
  /** A request is in progress; the field is disabled. */
  readonly isPending: boolean;
}
