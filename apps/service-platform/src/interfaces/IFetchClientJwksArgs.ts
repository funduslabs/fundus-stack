import type { ITenant } from "./ITenant.ts";

/**
 * A key document to fetch.
 */
export interface IFetchClientJwksArgs {
  /** The `jwks_uri`. */
  readonly url: string;
  /** The tenant of the client, for whom the way out makes the call. */
  readonly tenant: ITenant;
  /** Whether the URL may reach private networks the way out allows (`oauth.jwksUri.canReachPrivateNetworks`). */
  readonly canReachPrivateNetworks: boolean;
}
