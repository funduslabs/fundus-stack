import type { IFetchProviderMetadataArgs } from "../interfaces/IFetchProviderMetadataArgs.ts";

/**
 * The key of an identity provider in the cache: tenant and issuer, so no
 * tenant uses what the way out fetched for another.
 *
 * @param input - The tenant and the issuer.
 * @returns The key.
 */
export function providerCacheKeyOf(input: IFetchProviderMetadataArgs): string {
  return `${input.tenant.id} ${input.issuer}`;
}
