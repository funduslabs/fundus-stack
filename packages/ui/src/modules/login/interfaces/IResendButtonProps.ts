import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ILoginStepProps } from "./ILoginStepProps.ts";

/** Props of `ResendButton`. */
export interface IResendButtonProps extends ILoginStepProps, Pick<ILoginScreenProps, "onResendCode"> {
  /** When a new code may be requested; `null` once no resend is left. */
  readonly resendAvailableAt: string | null;
}
