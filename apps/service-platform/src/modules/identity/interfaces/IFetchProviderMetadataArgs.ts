import type { ITenant } from "../../../interfaces/ITenant.ts";

/**
 * The discovery document to fetch: of an issuer, for a tenant.
 */
export interface IFetchProviderMetadataArgs {
  /** The tenant for whom the way out makes the call. */
  readonly tenant: ITenant;
  /** The configured issuer of the identity provider. */
  readonly issuer: string;
}
