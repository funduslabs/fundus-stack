import { attempt } from "@fundusstack/platform-sdk/core";
import { createLocalJWKSet, errors, type JWTVerifyGetKey } from "jose";
import type { IRequestContext } from "../interfaces/IRequestContext.ts";
import { fetchClientJwks } from "./fetchClientJwks.ts";
import { requestTenantOf } from "./requestTenantOf.ts";
import type { ICachedClientJwks } from "../interfaces/ICachedClientJwks.ts";
import type { IClientJwks } from "../interfaces/IClientJwks.ts";
import type { IClientKeySource } from "../interfaces/IClientKeySource.ts";
import { useClientKeysCache } from "../clients/useClientKeysCache.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";

/** How soon keys that lack the signing key may be fetched again. */
const REFETCH_AFTER_MS = 30_000;

/** Most key documents a replica keeps. */
const MAX_ENTRIES = 1000;

/**
 * The key lookup of one client for `jwtVerify`: the registered keys, or the
 * keys behind its `jwks_uri`, cached per replica and fetched again when the
 * assertion names a key that is not among them (rotation).
 *
 * @param context - The request.
 * @param source - The client's keys or their URL.
 * @returns The key lookup.
 */
export function createClientKeysResolver(
  context: IRequestContext,
  source: IClientKeySource,
): JWTVerifyGetKey {
  const { jwks, jwksUri } = source;
  return async (header, token) => {
    if (jwksUri === null) return keyOf(jwks ?? { keys: [] })(header, token);
    const cached = await cachedKeysOf(context, jwksUri);
    const found = await attempt(() => keyOf(cached.jwks)(header, token));
    if (found.isOk) return found.value;
    const isStale = Date.now() - cached.fetchedAt >= REFETCH_AFTER_MS;
    // jose's own error again, which is what `jwtVerify` fails with.
    if (!(found.error instanceof errors.JWKSNoMatchingKey) || !isStale)
      return keyOf(cached.jwks)(header, token);
    return keyOf((await refetch(context, jwksUri)).jwks)(header, token);
  };
}

/** `jose`'s lookup in a set of keys. */
function keyOf(jwks: IClientJwks): JWTVerifyGetKey {
  return createLocalJWKSet(jwks);
}

/** The cached keys of a URL, fetched when missing or too old. */
async function cachedKeysOf(context: IRequestContext, url: string): Promise<ICachedClientJwks> {
  const cached = useClientKeysCache().get(url);
  const isFresh =
    cached !== undefined && Date.now() - cached.fetchedAt < usePlatformConfig().oauth.jwksUri.maxAge;
  return isFresh ? cached : refetch(context, url);
}

/**
 * Fetches the keys of a URL through the way out for the tenant of the
 * request and caches them, dropping the oldest entry when full. Keys that
 * cannot be fetched are logged and count as none, so the assertion is
 * refused.
 */
async function refetch(context: IRequestContext, url: string): Promise<ICachedClientJwks> {
  const tenant = requestTenantOf(context);
  const { canReachPrivateNetworks } = usePlatformConfig().oauth.jwksUri;
  const fetched = tenant.isOk
    ? await fetchClientJwks({ url, tenant: tenant.value, canReachPrivateNetworks })
    : tenant;
  if (!fetched.isOk) {
    context.logger.warn("keys of a client not fetched", { error: fetched.error });
    return { jwks: { keys: [] }, fetchedAt: 0 };
  }
  const entry = { jwks: fetched.value, fetchedAt: Date.now() };
  const oldest = useClientKeysCache().keys().next().value;
  if (useClientKeysCache().size >= MAX_ENTRIES && oldest !== undefined) useClientKeysCache().delete(oldest);
  useClientKeysCache().set(url, entry);
  return entry;
}
