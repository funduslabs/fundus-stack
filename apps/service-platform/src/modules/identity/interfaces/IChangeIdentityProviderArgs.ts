import type { ITenant } from "../../../interfaces/ITenant.ts";
import type { IUpdateIdentityProviderArgs } from "./IUpdateIdentityProviderArgs.ts";

/**
 * What `changeIdentityProvider` applies inside the transaction of a `PATCH`.
 */
export interface IChangeIdentityProviderArgs extends IUpdateIdentityProviderArgs {
  /** The tenant of the request, whose address is part of the resource. */
  readonly tenant: ITenant;
  /** The new client secret, already encrypted; `undefined` keeps the stored one. */
  readonly clientSecret: string | undefined;
}
