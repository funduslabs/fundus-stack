import { attempt } from "@fundusstack/platform-sdk/core";
import { createLocalJWKSet, errors, type JSONWebKeySet, type JWTVerifyGetKey } from "jose";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IProviderKeysOfArgs } from "../interfaces/IProviderKeysOfArgs.ts";
import { fetchProviderJwks } from "./fetchProviderJwks.ts";
import { providerCacheKeyOf } from "./providerCacheKeyOf.ts";
import { storeProviderCacheEntry } from "./storeProviderCacheEntry.ts";

/**
 * The key lookup of an identity provider for `jwtVerify`: its keys from
 * the cache, fetched through the way out when there are none yet, and once
 * more when the ID token names a key that is not among them (rotation).
 * Keys that cannot be fetched count as none, so the token is refused.
 *
 * @param context - The request, for the log.
 * @param input - The tenant, the issuer and what the replica holds of the provider.
 * @returns The key lookup.
 */
export function providerKeysOf(context: IRequestContext, input: IProviderKeysOfArgs): JWTVerifyGetKey {
  return async (header, token) => {
    const cached = input.entry.jwks;
    const jwks = cached ?? (await refetch(context, input));
    const found = await attempt(() => createLocalJWKSet(jwks)(header, token));
    if (found.isOk) return found.value;
    // jose's own error again, which is what `jwtVerify` fails with.
    if (cached === undefined || !(found.error instanceof errors.JWKSNoMatchingKey))
      return createLocalJWKSet(jwks)(header, token);
    return createLocalJWKSet(await refetch(context, input))(header, token);
  };
}

/** Fetches the keys of the provider and keeps them with its discovery document. */
async function refetch(context: IRequestContext, input: IProviderKeysOfArgs): Promise<JSONWebKeySet> {
  const fetched = await fetchProviderJwks({ tenant: input.tenant, url: input.entry.metadata.jwks_uri });
  if (!fetched.isOk) {
    context.logger.warn("keys of an identity provider not fetched", { error: fetched.error });
    return { keys: [] };
  }
  storeProviderCacheEntry(providerCacheKeyOf(input), { ...input.entry, jwks: fetched.value });
  return fetched.value;
}
