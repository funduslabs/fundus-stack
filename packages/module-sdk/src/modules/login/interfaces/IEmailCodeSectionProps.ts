import type { IEmailCodeMethod } from "./IEmailCodeMethod.ts";
import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ILoginStepProps } from "./ILoginStepProps.ts";

/** Props of `EmailCodeSection`. */
export interface IEmailCodeSectionProps extends ILoginStepProps, Pick<ILoginScreenProps, "onEmailSubmit"> {
  /** The email code method of the host. */
  readonly method: IEmailCodeMethod;
  /** The host offers single sign-on too, shown above. */
  readonly hasSso: boolean;
}
