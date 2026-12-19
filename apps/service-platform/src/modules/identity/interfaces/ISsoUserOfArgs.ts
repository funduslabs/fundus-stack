import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIdentityProvider } from "./IIdentityProvider.ts";
import type { IProviderIdentity } from "./IProviderIdentity.ts";
import type { IProvisionUser } from "./IProvisionUser.ts";

/**
 * A verified identity of a provider whose user a single sign-on looks for.
 */
export interface ISsoUserOfArgs {
  /** The transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The tenant, for its just-in-time provisioning setting. */
  readonly tenant: ITenant;
  /** The identity provider. */
  readonly provider: IIdentityProvider;
  /** What its ID token vouched for. */
  readonly identity: IProviderIdentity;
  /** Creates an unknown user (directory's `provisionUser`). */
  readonly provisionUser: IProvisionUser;
}
