import type { ApiError } from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { platformError } from "../http/platformError.ts";
import createClient from "openapi-fetch";
import { internalOrigin } from "../http/internalOrigin.ts";
import { reachPlatform } from "../http/platformJsonApi.ts";
import { readTokenClaims } from "../http/readTokenClaims.ts";
import type { CachedCredential } from "../interfaces/CachedCredential.ts";
import type { CredentialRequestInput } from "../interfaces/CredentialRequestInput.ts";
import type { PlatformCredential } from "../interfaces/PlatformCredential.ts";
import type { PlatformTransport } from "../interfaces/PlatformTransport.ts";
import type { ServiceCredentials } from "../interfaces/ServiceCredentials.ts";
import type { ServiceCredentialsInput } from "../interfaces/ServiceCredentialsInput.ts";
import type { paths } from "../openapi/v1.ts";
import { requestServiceCredential } from "./requestServiceCredential.ts";

/** Default of `renewBeforeExpiry`: ten seconds, a sixth of the 60 seconds a JWT lives. */
const DEFAULT_RENEW_BEFORE_EXPIRY = 10_000;

/** The path of the token endpoint. */
const TOKEN_PATH = "/api/platform/v1/auth/oauth/token";

/** A tenant or user id as the platform creates it. */
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/iu;

/** The receiver when none is named. */
const PLATFORM = "platform";

/** The token type of the JWT a service received (RFC 8693 §3). */
const ACCESS_TOKEN_TYPE = "urn:ietf:params:oauth:token-type:access_token";

/**
 * The JWTs of one service (policy § 9.7): `forTenant` for its own work with
 * the client credentials grant, one JWT per tenant and receiver; `exchange`
 * for a call while it handles a request with the token exchange grant, one
 * JWT per received JWT and receiver; `forUser` for work for a user outside a
 * request with the jwt-bearer grant and `private_key_jwt`, one JWT per user
 * and receiver. Each is cached and renewed
 * `renewBeforeExpiry` before it expires (at most half its lifetime);
 * concurrent calls share one token request; a failed request is not cached;
 * a JWT the receiver answers `401` to is dropped and requested again. With
 * `internalUrl` the token endpoint of the platform's internal address is
 * asked.
 */
export function createServiceCredentials(input: ServiceCredentialsInput): ServiceCredentials {
  const internal = input.internalUrl === undefined ? undefined : internalOrigin(input.internalUrl);
  const baseUrl = internal?.isOk === true ? internal.value : input.platformUrl;
  const api = createClient<paths>({ baseUrl, fetch: reachPlatform(input.fetch) });
  const tokenEndpoint = `${new URL(baseUrl).origin}${TOKEN_PATH}`;
  const renewBeforeExpiry = input.renewBeforeExpiry ?? DEFAULT_RENEW_BEFORE_EXPIRY;
  const cache = new Map<string, CachedCredential>();

  /** The cached credential under `key` while it is fresh, otherwise a new one from `grant`. */
  const credentialFor = (
    key: string,
    request: Pick<CredentialRequestInput, "grant" | "tenantId">,
  ): Promise<IResult<PlatformCredential, ApiError>> => {
    const cached = cache.get(key);
    if (cached !== undefined && (cached.renewAt === undefined || Date.now() < cached.renewAt))
      return cached.promise;
    const requestedAt = Date.now();
    const entry: CachedCredential = {
      promise: requestServiceCredential({
        api,
        tokenEndpoint,
        serviceSlug: input.serviceSlug,
        authentication: input.authentication,
        ...request,
      }).then((issued) => {
        if (!issued.isOk) {
          // A failed request is not cached, so the next call asks again.
          if (cache.get(key) === entry) cache.delete(key);
          return issued;
        }
        const { credential, lifetime } = issued.value;
        entry.credential = credential;
        entry.renewAt = requestedAt + lifetime - Math.min(renewBeforeExpiry, lifetime / 2);
        entry.expiresAt = requestedAt + lifetime;
        return ok(credential);
      }),
    };
    dropExpired(cache);
    cache.set(key, entry);
    return entry.promise;
  };

  /** The transport of one cache key. */
  const transportOf = (
    key: string,
    request: Pick<CredentialRequestInput, "grant" | "tenantId">,
  ): PlatformTransport => ({
    credential: () => credentialFor(key, request),
    renew: (rejected) => {
      if (cache.get(key)?.credential?.token === rejected.token) cache.delete(key);
    },
  });

  return {
    forTenant: (tenantId, options) => {
      const audience = options?.audience ?? PLATFORM;
      if (internal?.isOk === false) return refusedTransport(internal.error);
      if (!UUID.test(tenantId)) {
        return refusedTransport(platformError("bad_request", `${tenantId} is not a tenant id.`));
      }
      return transportOf(`client_credentials\u0000${audience}\u0000${tenantId}`, {
        tenantId,
        grant: { grant_type: "client_credentials", resource: `urn:fundus:tenant:${tenantId}`, audience },
      });
    },
    exchange: (receivedJwt, options) => {
      const audience = options?.audience ?? PLATFORM;
      if (internal?.isOk === false) return refusedTransport(internal.error);
      const claims = readTokenClaims(receivedJwt);
      if (!claims.isOk) return refusedTransport(claims.error);
      const { tenantId } = claims.value;
      return transportOf(`token-exchange\u0000${audience}\u0000${receivedJwt}`, {
        tenantId,
        grant: {
          grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
          subject_token: receivedJwt,
          subject_token_type: ACCESS_TOKEN_TYPE,
          audience,
        },
      });
    },
    forUser: (tenantId, userId, options) => {
      const audience = options?.audience ?? PLATFORM;
      if (internal?.isOk === false) return refusedTransport(internal.error);
      if (!("privateKey" in input.authentication)) {
        return refusedTransport(platformError("bad_request", "The jwt-bearer grant needs private_key_jwt."));
      }
      for (const id of [tenantId, userId]) {
        if (!UUID.test(id)) return refusedTransport(platformError("bad_request", `${id} is not an id.`));
      }
      return transportOf(`jwt-bearer\u0000${audience}\u0000${tenantId}\u0000${userId}`, {
        tenantId,
        grant: { grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", audience, userId },
      });
    },
  };
}

/** A transport whose every credential fails with `error`, so nothing is sent. */
function refusedTransport(error: ApiError): PlatformTransport {
  return { credential: async () => err(error) };
}

/** Removes the credentials that have expired, so tenants and requests no longer served do not pile up. */
function dropExpired(cache: Map<string, CachedCredential>): void {
  const now = Date.now();
  for (const [key, cached] of cache) {
    if (cached.expiresAt !== undefined && cached.expiresAt <= now) cache.delete(key);
  }
}
