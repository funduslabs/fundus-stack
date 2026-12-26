import type { ILoginScreenProps } from "./ILoginScreenProps.ts";
import type { ISsoMethod } from "./ISsoMethod.ts";

/** Props of `SsoButton`. */
export interface ISsoButtonProps extends Pick<ILoginScreenProps, "methodIcons" | "onSsoSignIn"> {
  /** The single sign-on method the button starts. */
  readonly method: ISsoMethod;
  /** A request is in progress; the button is disabled. */
  readonly isPending: boolean;
}
