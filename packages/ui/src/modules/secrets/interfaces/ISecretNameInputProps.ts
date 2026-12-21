import type { ChangeEvent } from "react";

/** Props of {@link SecretNameInput}. */
export interface ISecretNameInputProps {
  /** The name typed so far. */
  readonly value: string;
  /** Called on every change of the name. */
  readonly onChange: (event: ChangeEvent<HTMLInputElement>) => void;
  /** Disables the input. */
  readonly disabled: boolean;
}
