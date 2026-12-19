import type { ISignInRealm } from "../../../interfaces/ISignInRealm.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ICompleteSsoSignInArgs } from "./ICompleteSsoSignInArgs.ts";
import type { ISignIn } from "./ISignIn.ts";

/**
 * A single sign-on whose `state` came back, to finish.
 */
export interface IFinishSsoSignInArgs {
  /** The tenant of the host. */
  readonly tenant: ITenant;
  /** The realm of the tenant. */
  readonly realm: ISignInRealm;
  /** The sign-in as it was before it was taken. */
  readonly signIn: ISignIn;
  /** The callback. */
  readonly input: ICompleteSsoSignInArgs;
}
