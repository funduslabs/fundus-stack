import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ILoginStepProps } from "./ILoginStepProps.ts";

/** Props of `RecoveryCodesStep`. */
export interface IRecoveryCodesStepProps
  extends ILoginStepProps, Pick<ILoginScreenProps, "onRecoveryCodesSaved"> {
  /** The recovery codes, shown once. */
  readonly recoveryCodes: readonly string[];
}
