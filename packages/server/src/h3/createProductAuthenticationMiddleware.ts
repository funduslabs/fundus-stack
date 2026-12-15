import { FundusError } from "@fundusstack/core";
import type { Middleware } from "h3";
import type { PlatformCaller } from "../interfaces/PlatformCaller.ts";
import type { PlatformJwtClaims } from "../platformJwt/interfaces/PlatformJwtClaims.ts";
import { readBearerToken } from "../requests/readBearerToken.ts";
import type { ProductAuthenticationMiddlewareInput } from "./interfaces/ProductAuthenticationMiddlewareInput.ts";
import { platformCallerKey } from "./platformCallerKey.ts";
import { readRequestFields } from "./readRequestFields.ts";

/**
 * Creates the middleware that lets only requests with a valid platform JWT
 * into a product (ADR G-0011 §6.7): without one the answer is `401`
 * `unauthenticated` with `WWW-Authenticate: Bearer` (the reason is
 * logged, not returned); when the
 * platform's JWKS cannot be read it is `503` `platform_unavailable`.
 * Otherwise the caller (`sub`, tenant, `act`, client) goes into
 * the request context, read with `readPlatformCaller`. As route
 * middleware it comes after `describeOperation` and before
 * `createIdempotencyRouteMiddleware`, whose scope it provides.
 */
export function createProductAuthenticationMiddleware(
  input: ProductAuthenticationMiddlewareInput,
): Middleware {
  return async (event, next) => {
    const token = readBearerToken(event.req);
    if (token === undefined) throw unauthenticated();
    const verification = await input.verifierOf(event)(token);
    const logger = readRequestFields(event).logger;
    if (verification.status === "unavailable") {
      logger.error("The platform JWT could not be verified.", { reason: verification.reason });
      throw new FundusError("platform_unavailable", "The platform cannot be reached.", { status: 503 });
    }
    if (verification.status === "invalid") {
      logger.info("A platform JWT was refused.", { reason: verification.reason });
      throw unauthenticated();
    }
    event.context[platformCallerKey] = callerOf(verification.claims);
    return next();
  };
}

/** The `401` of a request without a valid platform JWT, with a Bearer challenge (RFC 6750 §3). */
function unauthenticated(): FundusError {
  return new FundusError("unauthenticated", "A valid platform JWT is required.", {
    status: 401,
    details: { headers: { "www-authenticate": "Bearer" } },
  });
}

/** The caller named by the claims of a verified platform JWT; a product serves only tenants. */
function callerOf(claims: PlatformJwtClaims): PlatformCaller {
  if (claims.tenantId === undefined) throw unauthenticated();
  return {
    sub: claims.sub,
    tenantId: claims.tenantId,
    ...(claims.act === undefined ? {} : { act: claims.act }),
    clientId: claims.client_id,
  };
}
