import { Field, Input } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX } from "react";
import type { ICodeInputProps } from "../interfaces/ICodeInputProps.ts";

/**
 * A field for the six digits of an authenticator app.
 *
 * @param props See {@link ICodeInputProps}.
 * @returns The labelled field, which keeps digits only.
 */
export function CodeInput({ label, value, error, disabled, onChange }: ICodeInputProps): JSX.Element {
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    onChange(event.target.value.replaceAll(/\D/gu, "").slice(0, 6));
  }
  return (
    <Field label={label} error={error} required>
      <Input
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        inputClassName="font-mono tracking-[0.3em]"
        disabled={disabled}
        value={value}
        onChange={handleChange}
        data-autofocus
      />
    </Field>
  );
}
