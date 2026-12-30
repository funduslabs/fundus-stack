import { Field, Input } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX } from "react";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IRecoveryCodeInputProps } from "../interfaces/IRecoveryCodeInputProps.ts";

/**
 * A field for one of the user's recovery codes.
 *
 * @param props See {@link IRecoveryCodeInputProps}.
 * @returns The labelled field.
 */
export function RecoveryCodeInput({
  value,
  error,
  disabled,
  onChange,
}: IRecoveryCodeInputProps): JSX.Element {
  const t = useIdentityText();
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    onChange(event.target.value);
  }
  return (
    <Field label={t.fixed("recoveryCode")} isMissing={value.trim() === ""} error={error} required>
      <Input
        name="recoveryCode"
        autoComplete="off"
        spellCheck={false}
        inputClassName="font-mono"
        disabled={disabled}
        value={value}
        onChange={handleChange}
        data-autofocus
      />
    </Field>
  );
}
