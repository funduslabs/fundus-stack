import { Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useIdentityText } from "../hooks/useIdentityText.ts";
import type { IStepUpFieldProps } from "../interfaces/IStepUpFieldProps.ts";
import { CodeInput } from "./CodeInput.tsx";
import { RecoveryCodeInput } from "./RecoveryCodeInput.tsx";

/**
 * The field of a new proof of identity, the six digits of an
 * authenticator app or a recovery code, and the button that switches
 * between the two.
 *
 * @param props See {@link IStepUpFieldProps}.
 * @returns The field for the chosen proof and the switch.
 */
export function StepUpField({
  kind,
  value,
  error,
  disabled,
  onChange,
  onKindChange,
}: IStepUpFieldProps): JSX.Element {
  const t = useIdentityText();
  function handleValueChange(next: string): void {
    onChange(next);
  }
  function handleSwitchClick(): void {
    onKindChange(kind === "code" ? "recoveryCode" : "code");
  }
  return (
    <>
      {kind === "code" ? (
        <CodeInput
          label={t("code")}
          value={value}
          error={error}
          disabled={disabled}
          onChange={handleValueChange}
        />
      ) : (
        <RecoveryCodeInput value={value} error={error} disabled={disabled} onChange={handleValueChange} />
      )}
      <Button type="button" size="sm" variant="ghost" disabled={disabled} onClick={handleSwitchClick}>
        {t.fixed(kind === "code" ? "stepUpWithRecovery" : "stepUpWithApp")}
      </Button>
    </>
  );
}
