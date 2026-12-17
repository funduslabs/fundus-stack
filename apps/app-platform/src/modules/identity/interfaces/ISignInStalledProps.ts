import type { Language } from "@fundusstack/module-sdk";
import type { ISignInFlow } from "./ISignInFlow.ts";

/** Props of `SignInStalled`. */
export interface ISignInStalledProps {
  /** The language of the screen. */
  readonly language: Language;
  /** The sign-in flow whose state could not be read. */
  readonly flow: ISignInFlow;
}
