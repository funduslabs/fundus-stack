import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useProviderCache } from "../clients/useProviderCache.ts";
import type { IFetchProviderMetadataArgs } from "../interfaces/IFetchProviderMetadataArgs.ts";
import type { IProviderCacheEntry } from "../interfaces/IProviderCacheEntry.ts";
import { fetchProviderMetadata } from "./fetchProviderMetadata.ts";
import { providerCacheKeyOf } from "./providerCacheKeyOf.ts";
import { storeProviderCacheEntry } from "./storeProviderCacheEntry.ts";

/**
 * The discovery document of an identity provider for a tenant, cached per
 * replica for `platform.oauth.identityProviders.maxAge` and fetched again
 * after that (`fetchProviderMetadata`).
 *
 * @param input - The tenant and the issuer.
 * @returns The cache entry, or why the document cannot be used.
 */
export async function providerMetadataOf(
  input: IFetchProviderMetadataArgs,
): Promise<IResult<IProviderCacheEntry, IRequestError>> {
  const key = providerCacheKeyOf(input);
  const cached = useProviderCache().get(key);
  const maxAge = usePlatformConfig().oauth.identityProviders.maxAge;
  if (cached !== undefined && Date.now() - cached.fetchedAt < maxAge) return ok(cached);
  const metadata = await fetchProviderMetadata(input);
  if (!metadata.isOk) return metadata;
  return ok(storeProviderCacheEntry(key, { metadata: metadata.value, fetchedAt: Date.now() }));
}
