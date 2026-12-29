import { AuthLayout, Button } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { useAuthText } from "../hooks/useAuthText.ts";
import type { IRecoveryCodesLostProps } from "../interfaces/IRecoveryCodesLostProps.ts";

/**
 * The enrolment completed, but its recovery codes cannot be shown again: the
 * user is told so before going on.
 *
 * @param props See {@link IRecoveryCodesLostProps}.
 * @returns The screen.
 */
export function RecoveryCodesLost({ language, onContinue }: IRecoveryCodesLostProps): JSX.Element {
  const t = useAuthText(language);
  return (
    <AuthLayout
      title={t.fixed("signInRecoveryCodesLostTitle")}
      description={t.fixed("signInRecoveryCodesLostDescription")}
    >
      <Button variant="primary" size="lg" className="w-full" onClick={onContinue}>
        {t.fixed("signInContinue")}
      </Button>
    </AuthLayout>
  );
}
