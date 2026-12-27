import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ILoginStepProps } from "./ILoginStepProps.ts";

/** Props of `MfaScanStep`. */
export interface IMfaScanStepProps extends ILoginStepProps, Pick<ILoginScreenProps, "onMfaSubmit"> {
  /** The `otpauth://` URI of the new authenticator, from `enroll-mfa`. */
  readonly otpauthUri: string;
}
