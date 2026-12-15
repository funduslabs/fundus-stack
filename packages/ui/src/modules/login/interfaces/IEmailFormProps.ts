import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ILoginStepProps } from "./ILoginStepProps.ts";

/** Props of `EmailForm`. */
export interface IEmailFormProps extends ILoginStepProps, Pick<ILoginScreenProps, "onEmailSubmit"> {
  /** Moves the focus into the email field, after the user opened the form. */
  readonly shouldFocus: boolean;
}
