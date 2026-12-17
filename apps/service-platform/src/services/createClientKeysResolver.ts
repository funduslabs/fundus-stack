import { createLocalJWKSet, errors, type JWTVerifyGetKey } from "jose";
import type { RequestContext } from "../interfaces/RequestContext.ts";
import { fetchClientJwks } from "./fetchClientJwks.ts";
import type { CachedClientJwks } from "../interfaces/CachedClientJwks.ts";
import type { ClientJwks } from "../interfaces/ClientJwks.ts";
import type { ClientKeySource } from "../interfaces/ClientKeySource.ts";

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
export function createClientKeysResolver(context: RequestContext, source: ClientKeySource): JWTVerifyGetKey {
  const { jwks, jwksUri } = source;
  return async (header, token) => {
    if (jwksUri === null) return keyOf(jwks ?? { keys: [] })(header, token);
    const cached = await cachedKeysOf(context, jwksUri);
    try {
      return await keyOf(cached.jwks)(header, token);
    } catch (error) {
      const isStale = Date.now() - cached.fetchedAt >= REFETCH_AFTER_MS;
      if (!(error instanceof errors.JWKSNoMatchingKey) || !isStale) throw error;
      return keyOf((await refetch(context, jwksUri)).jwks)(header, token);
    }
  };
}

/** `jose`'s lookup in a set of keys. */
function keyOf(jwks: ClientJwks): JWTVerifyGetKey {
  return createLocalJWKSet(jwks);
}

/** The cached keys of a URL, fetched when missing or too old. */
async function cachedKeysOf(context: RequestContext, url: string): Promise<CachedClientJwks> {
  const cached = context.clientKeysCache.get(url);
  const isFresh = cached !== undefined && Date.now() - cached.fetchedAt < context.config.oauth.jwksUri.maxAge;
  return isFresh ? cached : refetch(context, url);
}

/** Fetches the keys of a URL and caches them, dropping the oldest entry when full. */
async function refetch(context: RequestContext, url: string): Promise<CachedClientJwks> {
  const { allowedPrivateAddresses } = context.config.oauth.jwksUri;
  const entry = { jwks: await fetchClientJwks({ url, allowedPrivateAddresses }), fetchedAt: Date.now() };
  const oldest = context.clientKeysCache.keys().next().value;
  if (context.clientKeysCache.size >= MAX_ENTRIES && oldest !== undefined)
    context.clientKeysCache.delete(oldest);
  context.clientKeysCache.set(url, entry);
  return entry;
}
