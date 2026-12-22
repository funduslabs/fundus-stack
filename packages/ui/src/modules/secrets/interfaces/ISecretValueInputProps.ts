import type { ChangeEvent } from "react";

/** Props of {@link SecretValueInput}. */
export interface ISecretValueInputProps {
  /** The value typed so far. */
  readonly value: string;
  /** Called on every change of the value. */
  readonly onChange: (event: ChangeEvent<HTMLTextAreaElement>) => void;
  /** Disables the input and its button. */
  readonly disabled: boolean;
}
