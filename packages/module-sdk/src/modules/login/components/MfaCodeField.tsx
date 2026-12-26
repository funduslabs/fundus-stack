import type { JSX } from "react";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IMfaCodeFieldProps } from "../interfaces/IMfaCodeFieldProps.ts";
import { CodeInput } from "./CodeInput.tsx";
import { RecoveryCodeInput } from "./RecoveryCodeInput.tsx";

/**
 * The field of the MFA step: an authenticator code or a recovery code.
 *
 * @param props See {@link IMfaCodeFieldProps}.
 * @returns The field of the mode.
 */
export function MfaCodeField({ mode, value, onChange, isPending }: IMfaCodeFieldProps): JSX.Element {
  const t = useUiTranslation();
  if (mode === "recovery")
    return <RecoveryCodeInput value={value} onChange={onChange} isPending={isPending} />;
  return (
    <CodeInput
      label={t("loginScreen.authenticatorCode")}
      description={t("loginScreen.mfaDescription")}
      value={value}
      onChange={onChange}
      isPending={isPending}
    />
  );
}
