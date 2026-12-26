import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ISignIn } from "./ISignIn.ts";

/**
 * A single sign-on that was refused.
 */
export interface IFailSsoSignInArgs {
  /** The realm of the sign-in. */
  readonly realm: ISignInRealm;
  /** The sign-in. */
  readonly signIn: ISignIn;
  /** Why, for the log. */
  readonly refusal: IRequestError;
}
