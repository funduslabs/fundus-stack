import type { SignIn } from "./SignIn.ts";

/**
 * What `toSignInResource` maps.
 */
export interface SignInResourceInput {
  /** The stored sign-in. */
  readonly signIn: SignIn;
  /** Now, to show a sign-in past its expiry as `expired`. */
  readonly at: Date;
}
