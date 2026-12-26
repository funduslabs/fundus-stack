import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ILoginStepProps } from "./ILoginStepProps.ts";

/** Props of `EmailStep`. */
export interface IEmailStepProps
  extends
    ILoginStepProps,
    Pick<ILoginScreenProps, "methods" | "methodIcons" | "onSsoSignIn" | "onEmailSubmit"> {}
