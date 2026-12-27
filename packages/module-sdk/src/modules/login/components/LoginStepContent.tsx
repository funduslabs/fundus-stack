import type { JSX } from "react";
import type { ILoginStepContentProps } from "../interfaces/ILoginStepContentProps.ts";
import { EmailCodeStep } from "./EmailCodeStep.tsx";
import { EmailStep } from "./EmailStep.tsx";
import { MfaNameStep } from "./MfaNameStep.tsx";
import { MfaScanStep } from "./MfaScanStep.tsx";
import { MfaStep } from "./MfaStep.tsx";
import { RecoveryCodesStep } from "./RecoveryCodesStep.tsx";

/**
 * The form of the current step of the `LoginScreen`.
 *
 * @param props See {@link ILoginStepContentProps}.
 * @returns The component of the step.
 */
export function LoginStepContent(props: ILoginStepContentProps): JSX.Element {
  const { step } = props;
  switch (step.kind) {
    case "email":
      return <EmailStep {...props} />;
    case "email-code":
      return <EmailCodeStep {...props} step={step} isAttemptsShown={Boolean(props.error)} />;
    case "mfa":
      return <MfaStep {...props} />;
    case "mfa-enrollment":
      return step.otpauthUri ? (
        <MfaScanStep {...props} otpauthUri={step.otpauthUri} />
      ) : (
        <MfaNameStep {...props} />
      );
    case "recovery-codes":
      return <RecoveryCodesStep {...props} recoveryCodes={step.recoveryCodes} />;
  }
}
