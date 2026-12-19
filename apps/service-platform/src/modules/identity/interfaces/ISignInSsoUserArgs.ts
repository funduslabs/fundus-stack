import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IRealmTransactionStep } from "./IRealmTransactionStep.ts";
import type { IProviderSignIn } from "./IProviderSignIn.ts";
import type { IProvisionUser } from "./IProvisionUser.ts";
import type { ISignIn } from "./ISignIn.ts";

/**
 * A single sign-on to complete in the tenant's transaction.
 */
export interface ISignInSsoUserArgs extends IRealmTransactionStep {
  /** The tenant of the sign-in. */
  readonly tenant: ITenant;
  /** The sign-in. */
  readonly signIn: ISignIn;
  /** The provider and the identity it vouched for. */
  readonly providerSignIn: IProviderSignIn;
  /** Creates an unknown user (directory's `provisionUser`). */
  readonly provisionUser: IProvisionUser;
}
