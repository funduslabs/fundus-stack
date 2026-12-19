import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * The key set of an identity provider to fetch.
 */
export interface IFetchProviderJwksArgs {
  /** The tenant for whom the way out makes the call. */
  readonly tenant: ITenant;
  /** The `jwks_uri` of the discovery document. */
  readonly url: string;
}
