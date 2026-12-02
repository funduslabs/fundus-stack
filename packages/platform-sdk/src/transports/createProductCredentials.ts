import createClient from "openapi-fetch";
import { reachPlatform } from "../http/platformJsonApi.ts";
import type { CachedCredential } from "../interfaces/CachedCredential.ts";
import type { PlatformCredential } from "../interfaces/PlatformCredential.ts";
import type { ProductCredentials } from "../interfaces/ProductCredentials.ts";
import type { ProductCredentialsInput } from "../interfaces/ProductCredentialsInput.ts";
import type { paths } from "../openapi/v1.ts";
import { requestProductCredential } from "./requestProductCredential.ts";

/** Default of `renewBeforeExpiry`: one minute. */
const DEFAULT_RENEW_BEFORE_EXPIRY = 60_000;

/**
 * The product credentials of one product (ADR G-0012 §5.2, §11.3): one
 * cached token per tenant, renewed `renewBeforeExpiry` before it expires
 * (at most half its lifetime). Concurrent calls for a tenant share one
 * token request; a failed request is not cached; a token the platform
 * answers `401` to is dropped and requested again.
 */
export function createProductCredentials(input: ProductCredentialsInput): ProductCredentials {
  const api = createClient<paths>({ baseUrl: input.platformUrl, fetch: reachPlatform(input.fetch) });
  const renewBeforeExpiry = input.renewBeforeExpiry ?? DEFAULT_RENEW_BEFORE_EXPIRY;
  const cache = new Map<string, CachedCredential>();

  /** The cached credential of a tenant while it is fresh, otherwise a new one. */
  const credentialFor = (tenantId: string): Promise<PlatformCredential> => {
    const cached = cache.get(tenantId);
    if (cached !== undefined && (cached.renewAt === undefined || Date.now() < cached.renewAt))
      return cached.promise;
    const requestedAt = Date.now();
    const entry: CachedCredential = {
      promise: requestProductCredential({
        api,
        productSlug: input.productSlug,
        clientSecret: input.clientSecret,
        tenantId,
      }).then(
        ({ credential, lifetime }) => {
          entry.credential = credential;
          entry.renewAt = requestedAt + lifetime - Math.min(renewBeforeExpiry, lifetime / 2);
          entry.expiresAt = requestedAt + lifetime;
          return credential;
        },
        (error: unknown) => {
          if (cache.get(tenantId) === entry) cache.delete(tenantId);
          throw error;
        },
      ),
    };
    dropExpired(cache);
    cache.set(tenantId, entry);
    return entry.promise;
  };

  return {
    forTenant: (tenantId) => ({
      credential: () => credentialFor(tenantId),
      renew: (rejected) => {
        if (cache.get(tenantId)?.credential?.token === rejected.token) cache.delete(tenantId);
      },
    }),
  };
}

/** Removes the credentials that have expired, so tenants no longer served do not pile up. */
function dropExpired(cache: Map<string, CachedCredential>): void {
  const now = Date.now();
  for (const [tenantId, cached] of cache) {
    if (cached.expiresAt !== undefined && cached.expiresAt <= now) cache.delete(tenantId);
  }
}
