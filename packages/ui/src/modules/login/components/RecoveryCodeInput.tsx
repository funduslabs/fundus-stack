import type { ChangeEvent, JSX } from "react";
import { Field } from "../../../components/Field.tsx";
import { Input } from "../../../components/Input.tsx";
import { useUiTranslation } from "../../../hooks/useUiTranslation.ts";
import type { IRecoveryCodeInputProps } from "../interfaces/IRecoveryCodeInputProps.ts";

/**
 * A field for one of the recovery codes, instead of an authenticator code.
 *
 * @param props See {@link IRecoveryCodeInputProps}.
 * @returns The labelled field.
 */
export function RecoveryCodeInput({ value, onChange, isPending }: IRecoveryCodeInputProps): JSX.Element {
  const t = useUiTranslation();
  function handleChange(event: ChangeEvent<HTMLInputElement>): void {
    onChange(event.target.value);
  }
  return (
    <Field label={t("loginScreen.recoveryCode")} description={t("loginScreen.recoveryCodeDescription")}>
      <Input
        name="recovery-code"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={64}
        required
        size="lg"
        inputClassName="font-mono"
        disabled={isPending}
        value={value}
        onChange={handleChange}
        data-autofocus
      />
    </Field>
  );
}
