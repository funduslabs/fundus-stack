import type { JSX } from "react";
import { Input } from "../../components/components/Input.tsx";
import type { ISecretNameInputProps } from "../interfaces/ISecretNameInputProps.ts";

/**
 * The input of the name of a new secret, in the monospace face of identifiers.
 * Browsers neither fill nor correct it.
 *
 * @param props See {@link ISecretNameInputProps}; inside a `Field`, id and state come from the field.
 * @returns The input.
 */
export function SecretNameInput({ value, onChange, disabled }: ISecretNameInputProps): JSX.Element {
  return (
    <Input
      name="name"
      autoComplete="off"
      autoCapitalize="characters"
      spellCheck={false}
      value={value}
      onChange={onChange}
      disabled={disabled}
      inputClassName="font-mono"
    />
  );
}
