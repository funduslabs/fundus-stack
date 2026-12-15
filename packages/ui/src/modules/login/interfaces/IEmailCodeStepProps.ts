import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ILoginStep } from "./ILoginStep.ts";
import type { ILoginStepProps } from "./ILoginStepProps.ts";

/** Props of `EmailCodeStep`. */
export interface IEmailCodeStepProps
  extends ILoginStepProps, Pick<ILoginScreenProps, "onEmailCodeSubmit" | "onResendCode"> {
  /** The step, with the address and when a new code may be requested. */
  readonly step: Extract<ILoginStep, { readonly kind: "email-code" }>;
  /** Shows how many attempts are left, after a wrong code. */
  readonly isAttemptsShown: boolean;
}
