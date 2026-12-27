import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ILoginStepProps } from "./ILoginStepProps.ts";

/** Props of `MfaNameStep`. */
export interface IMfaNameStepProps extends ILoginStepProps, Pick<ILoginScreenProps, "onMfaEnroll"> {}
