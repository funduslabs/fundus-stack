import { Field, Input } from "@fundusstack/module-sdk/components";
import type { ChangeEvent, JSX } from "react";
import { SIX_DIGITS } from "../constants/SIX_DIGITS.ts";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { ICodeInputProps } from "../interfaces/ICodeInputProps.ts";

/**
 * A field for the six digits of an authenticator app.
 *
 * @param props See {@link ICodeInputProps}.
 * @returns The labelled field, which keeps digits only.
 */
export function CodeInput({ label, value, error, disabled, onChange }: ICodeInputProps): JSX.Element {
  const t = useIdentityText();
  const isIncomplete = value !== "" && !SIX_DIGITS.test(value);
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    onChange(event.target.value.replaceAll(/\D/gu, "").slice(0, 6));
  }
  return (
    <Field
      label={label}
      isMissing={value === ""}
      problem={isIncomplete && t.fixed("codeIncomplete")}
      error={error}
      required
    >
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
