import type { Tenant } from "./Tenant.ts";

/**
 * A key document to fetch.
 */
export interface FetchClientJwksInput {
  /** The `jwks_uri`. */
  readonly url: string;
  /** The tenant of the client, for whom the way out makes the call. */
  readonly tenant: Tenant;
  /** Whether the URL may reach private networks the way out allows (`oauth.jwksUri.allowPrivateNetworks`). */
  readonly allowPrivateNetworks: boolean;
}
