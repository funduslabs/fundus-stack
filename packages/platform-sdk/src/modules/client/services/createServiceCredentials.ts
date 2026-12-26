import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { err } from "../../core/services/err.ts";
import { platformError } from "../errors/platformError.ts";
import createClient from "openapi-fetch";
import { cachedServiceCredential } from "./cachedServiceCredential.ts";
import { internalOrigin } from "./internalOrigin.ts";
import { reachPlatform } from "./reachPlatform.ts";
import { readTokenClaims } from "./readTokenClaims.ts";
import type { ICachedCredential } from "../interfaces/ICachedCredential.ts";
import type { IRequestServiceCredentialArgs } from "../interfaces/IRequestServiceCredentialArgs.ts";
import type { IPlatformTransport } from "../interfaces/IPlatformTransport.ts";
import type { IServiceCredentials } from "../interfaces/IServiceCredentials.ts";
import type { IServiceCredentialsContext } from "../interfaces/IServiceCredentialsContext.ts";
import type { ICreateServiceCredentialsArgs } from "../interfaces/ICreateServiceCredentialsArgs.ts";
import type { paths } from "../../../generated/v1.ts";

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
 *
 * @param input - The platform's URL, the service's identity and keys, the renewal margin and, optionally, the internal address.
 * @returns The credentials of the service, with `forTenant`, `exchange` and the other ways to get a JWT.
 */
export function createServiceCredentials(input: ICreateServiceCredentialsArgs): IServiceCredentials {
  const internal = input.internalUrl === undefined ? undefined : internalOrigin(input.internalUrl);
  const baseUrl = internal?.isOk === true ? internal.value : input.platformUrl;
  const context: IServiceCredentialsContext = {
    api: createClient<paths>({ baseUrl, fetch: reachPlatform(input.fetch) }),
    tokenEndpoint: `${new URL(baseUrl).origin}${TOKEN_PATH}`,
    serviceSlug: input.serviceSlug,
    authentication: input.authentication,
    renewBeforeExpiry: input.renewBeforeExpiry ?? DEFAULT_RENEW_BEFORE_EXPIRY,
    cache: new Map<string, ICachedCredential>(),
    ...(internal?.isOk === false ? { refusal: internal.error } : {}),
  };
  return {
    forTenant: (tenantId, options) => tenantTransport(context, tenantId, options?.audience ?? PLATFORM),
    exchange: (receivedJwt, options) =>
      exchangeTransport(context, receivedJwt, options?.audience ?? PLATFORM),
    forUser: (tenantId, userId, options) =>
      userTransport(context, { tenantId, userId }, options?.audience ?? PLATFORM),
  };
}

/** The transport of the client credentials grant for one tenant and receiver. */
function tenantTransport(
  context: IServiceCredentialsContext,
  tenantId: string,
  audience: string,
): IPlatformTransport {
  if (context.refusal !== undefined) return refusedTransport(context.refusal);
  if (!UUID.test(tenantId)) {
    return refusedTransport(platformError("bad_request", `${tenantId} is not a tenant id.`));
  }
  return transportOf(context, `client_credentials\u0000${audience}\u0000${tenantId}`, {
    tenantId,
    grant: { grant_type: "client_credentials", resource: `urn:fundus:tenant:${tenantId}`, audience },
  });
}

/** The transport of the token exchange grant for one received JWT and receiver. */
function exchangeTransport(
  context: IServiceCredentialsContext,
  receivedJwt: string,
  audience: string,
): IPlatformTransport {
  if (context.refusal !== undefined) return refusedTransport(context.refusal);
  const claims = readTokenClaims(receivedJwt);
  if (!claims.isOk) return refusedTransport(claims.error);
  const { tenantId } = claims.value;
  return transportOf(context, `token-exchange\u0000${audience}\u0000${receivedJwt}`, {
    tenantId,
    grant: {
      grant_type: "urn:ietf:params:oauth:grant-type:token-exchange",
      subject_token: receivedJwt,
      subject_token_type: ACCESS_TOKEN_TYPE,
      audience,
    },
  });
}

/** The transport of the jwt-bearer grant for one user and receiver. */
function userTransport(
  context: IServiceCredentialsContext,
  user: { readonly tenantId: string; readonly userId: string },
  audience: string,
): IPlatformTransport {
  const { tenantId, userId } = user;
  if (context.refusal !== undefined) return refusedTransport(context.refusal);
  if (!("privateKey" in context.authentication)) {
    return refusedTransport(platformError("bad_request", "The jwt-bearer grant needs private_key_jwt."));
  }
  const invalidId = [tenantId, userId].find((id) => !UUID.test(id));
  if (invalidId !== undefined) {
    return refusedTransport(platformError("bad_request", `${invalidId} is not an id.`));
  }
  return transportOf(context, `jwt-bearer\u0000${audience}\u0000${tenantId}\u0000${userId}`, {
    tenantId,
    grant: { grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", audience, userId },
  });
}

/** The transport of one cache key. */
function transportOf(
  context: IServiceCredentialsContext,
  key: string,
  request: Pick<IRequestServiceCredentialArgs, "grant" | "tenantId">,
): IPlatformTransport {
  return {
    credential: () => cachedServiceCredential(context, key, request),
    renew: (rejected) => {
      if (context.cache.get(key)?.credential?.token === rejected.token) context.cache.delete(key);
    },
  };
}

/** A transport whose every credential fails with `error`, so nothing is sent. */
function refusedTransport(error: IApiError): IPlatformTransport {
  return { credential: async () => err(error) };
}
