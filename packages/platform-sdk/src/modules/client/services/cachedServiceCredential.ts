import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import type { ICachedCredential } from "../interfaces/ICachedCredential.ts";
import type { IIssuedCredential } from "../interfaces/IIssuedCredential.ts";
import type { IPlatformCredential } from "../interfaces/IPlatformCredential.ts";
import type { IRequestServiceCredentialArgs } from "../interfaces/IRequestServiceCredentialArgs.ts";
import type { IServiceCredentialsContext } from "../interfaces/IServiceCredentialsContext.ts";
import { requestServiceCredential } from "./requestServiceCredential.ts";

/**
 * The cached credential under `key` while it is fresh, otherwise a new one
 * from the grant of `request`. Concurrent calls share one token request; a
 * failed request is not cached.
 *
 * @param context - What the transports of one `createServiceCredentials` share, the cache included.
 * @param key - The cache key of the grant, tenant or user and receiver.
 * @param request - The grant and the tenant the JWT must be issued for.
 * @returns The credential.
 */
export function cachedServiceCredential(
  context: IServiceCredentialsContext,
  key: string,
  request: Pick<IRequestServiceCredentialArgs, "grant" | "tenantId">,
): Promise<IResult<IPlatformCredential, IApiError>> {
  const { cache } = context;
  const cached = cache.get(key);
  if (cached !== undefined && (cached.renewAt === undefined || Date.now() < cached.renewAt))
    return cached.promise;
  const requestedAt = Date.now();
  const entry: ICachedCredential = {
    promise: requestServiceCredential({
      api: context.api,
      tokenEndpoint: context.tokenEndpoint,
      serviceSlug: context.serviceSlug,
      authentication: context.authentication,
      ...request,
    }).then((issued) => settle(context, { key, entry, requestedAt }, issued)),
  };
  dropExpired(cache);
  cache.set(key, entry);
  return entry.promise;
}

/**
 * Stores an issued credential in the entry of its request, unless a later
 * request already replaced it; a failed request is not cached, so the next
 * call asks again.
 */
function settle(
  context: IServiceCredentialsContext,
  request: { readonly key: string; readonly entry: ICachedCredential; readonly requestedAt: number },
  issued: IResult<IIssuedCredential, IApiError>,
): IResult<IPlatformCredential, IApiError> {
  const { cache } = context;
  const { key, entry, requestedAt } = request;
  if (!issued.isOk) {
    if (cache.get(key) === entry) cache.delete(key);
    return issued;
  }
  const { credential, lifetime } = issued.value;
  // The entry is readonly: a copy with the credential replaces it, unless a later request already did.
  if (cache.get(key) === entry) {
    cache.set(key, {
      ...entry,
      credential,
      renewAt: requestedAt + lifetime - Math.min(context.renewBeforeExpiry, lifetime / 2),
      expiresAt: requestedAt + lifetime,
    });
  }
  return ok(credential);
}

/** Removes the credentials that have expired, so tenants and requests no longer served do not pile up. */
function dropExpired(cache: Map<string, ICachedCredential>): void {
  const now = Date.now();
  for (const [key, cached] of cache) {
    if (cached.expiresAt !== undefined && cached.expiresAt <= now) cache.delete(key);
  }
}
