import type { ISignInStep } from "./ISignInStep.ts";

/**
 * What `completeSignIn` needs.
 */
export interface ICompleteSignInArgs extends ISignInStep {
  /** Whether an authenticator or recovery code was verified. */
  readonly hasMfa: boolean;
}
