import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ILoginStepProps } from "./ILoginStepProps.ts";

/** Props of `MfaStep`. */
export interface IMfaStepProps extends ILoginStepProps, Pick<ILoginScreenProps, "onMfaSubmit"> {}
