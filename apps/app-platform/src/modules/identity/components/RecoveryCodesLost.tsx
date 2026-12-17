import { AuthLayout, Button } from "@fundusstack/ui";
import type { JSX } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IRecoveryCodesLostProps } from "../interfaces/IRecoveryCodesLostProps.ts";

/**
 * The enrolment completed, but its recovery codes cannot be shown again: the
 * user is told so before going on (ADR 0014 §2).
 *
 * @param props See {@link IRecoveryCodesLostProps}.
 * @returns The screen.
 */
export function RecoveryCodesLost({ language, onContinue }: IRecoveryCodesLostProps): JSX.Element {
  const t = useAuthText(language);
  return (
    <AuthLayout
      title={t("signInRecoveryCodesLostTitle")}
      description={t("signInRecoveryCodesLostDescription")}
    >
      <Button variant="primary" size="lg" className="w-full" onClick={onContinue}>
        {t("signInContinue")}
      </Button>
    </AuthLayout>
  );
}
