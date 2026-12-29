import { type JSX, useState } from "react";
import { Button } from "../../components/components/Button.tsx";
import { Checkbox } from "../../components/components/Checkbox.tsx";
import { Field } from "../../components/components/Field.tsx";
import { useUiTranslation } from "../../components/hooks/useUiTranslation.ts";
import type { IRecoveryCodesStepProps } from "../interfaces/IRecoveryCodesStepProps.ts";
import { RecoveryCodesActions } from "./RecoveryCodesActions.tsx";

/**
 * The last step after an MFA enrolment: the recovery codes, shown once,
 * until the user confirms that they saved them.
 *
 * @param props See {@link IRecoveryCodesStepProps}.
 * @returns The codes, ways to keep them, the confirmation and the button that continues.
 */
export function RecoveryCodesStep(props: IRecoveryCodesStepProps): JSX.Element {
  const { isPending, recoveryCodes, onRecoveryCodesSaved } = props;
  const t = useUiTranslation();
  const [isSaved, setIsSaved] = useState(false);
  function handleCheckedChange(checked: boolean | "indeterminate"): void {
    setIsSaved(checked === true);
  }
  function handleContinueClick(): void {
    void onRecoveryCodesSaved?.();
  }
  return (
    <>
      <ol
        aria-label={t("loginScreen.recoveryCodesList")}
        tabIndex={-1}
        data-autofocus
        className="grid grid-cols-2 gap-x-6 gap-y-1.5 rounded-md border border-border bg-surface-sunken p-4 text-center font-mono text-base text-fg"
      >
        {recoveryCodes.map((code) => (
          <li key={code}>{code}</li>
        ))}
      </ol>
      <RecoveryCodesActions text={`${recoveryCodes.join("\n")}\n`} isPending={isPending} />
      <Field label={t.fixed("loginScreen.recoveryCodesSaved")} orientation="horizontal">
        <Checkbox checked={isSaved} disabled={isPending} onCheckedChange={handleCheckedChange} />
      </Field>
      <Button
        variant="primary"
        size="lg"
        className="w-full"
        disabled={!isSaved || props.disabledActions.includes("submit")}
        isLoading={isPending}
        onClick={handleContinueClick}
      >
        {t.fixed("loginScreen.continue")}
      </Button>
    </>
  );
}
