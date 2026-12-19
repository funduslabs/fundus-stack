import type { ISignIn } from "./ISignIn.ts";

/**
 * What `toSignInResource` maps.
 */
export interface IToSignInResourceArgs {
  /** The stored sign-in. */
  readonly signIn: ISignIn;
  /** Now, to show a sign-in past its expiry as `expired`. */
  readonly at: Date;
}
