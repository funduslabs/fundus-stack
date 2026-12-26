import type { ChangeEvent, JSX } from "react";
import { Field } from "../../components/components/Field.tsx";
import { Input } from "../../components/components/Input.tsx";
import type { ICodeInputProps } from "../interfaces/ICodeInputProps.ts";
import { digitsOnly } from "../services/digitsOnly.ts";

/**
 * A field for a 6-digit code from an email or an authenticator.
 *
 * @param props See {@link ICodeInputProps}.
 * @returns The labelled field, which keeps digits only.
 */
export function CodeInput({ label, description, value, onChange, isPending }: ICodeInputProps): JSX.Element {
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    onChange(digitsOnly(event.target.value));
  }
  return (
    <Field label={label} description={description}>
      <Input
        name="code"
        inputMode="numeric"
        autoComplete="one-time-code"
        pattern="[0-9]{6}"
        required
        size="lg"
        inputClassName="font-mono tracking-[0.3em]"
        disabled={isPending}
        value={value}
        onChange={handleChange}
        data-autofocus
      />
    </Field>
  );
}
