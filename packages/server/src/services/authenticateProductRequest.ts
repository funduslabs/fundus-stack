import { err, type IResult, ok } from "@fundusstack/core";
import type { H3Event, H3EventContext } from "h3";
import type { IPlatformCaller } from "../interfaces/IPlatformCaller.ts";
import type { IRequestError } from "../interfaces/IRequestError.ts";
import type { IPlatformJwtClaims } from "../interfaces/IPlatformJwtClaims.ts";
import { readBearerToken } from "./readBearerToken.ts";
import type { IAuthenticateProductRequestArgs } from "../interfaces/IAuthenticateProductRequestArgs.ts";
import { findRequestState } from "./findRequestState.ts";
import { PLATFORM_CALLER_KEY } from "../constants/PLATFORM_CALLER_KEY.ts";

/** The `401` of a request without a valid platform JWT, with a Bearer challenge (RFC 6750 §3). */
const UNAUTHENTICATED: IRequestError = {
  code: "unauthenticated",
  detail: "A valid platform JWT is required.",
  headers: { "www-authenticate": "Bearer" },
} as const;

/**
 * Lets only requests with a valid platform JWT into a product (ADR G-0011
 * §6.7). The caller (`sub`, tenant, `act`, client) goes into the request
 * context, read with `readPlatformCaller`, and `sub`, tenant and `act` into
 * every later log entry of the request. A product runs it in the first
 * route middleware after `describeOperation` and throws a failure with
 * `toHttpError`; it comes before `createIdempotencyRouteMiddleware`, whose
 * scope it provides.
 *
 * @param event - The event of the request.
 * @param input - How to find the verifier of platform JWTs.
 * @returns The caller, or `unauthenticated` (`401` with `WWW-Authenticate:
 *   Bearer`) without a valid platform JWT, or `platform_unavailable` (`503`)
 *   when the platform's JWKS cannot be read.
 */
export async function authenticateProductRequest(
  event: H3Event,
  input: IAuthenticateProductRequestArgs,
): Promise<IResult<IPlatformCaller, IRequestError>> {
  const token = readBearerToken(event.req);
  if (token === undefined) return err(UNAUTHENTICATED);
  const verification = await input.verifierOf(event)(token);
  if (verification.status === "unavailable") {
    return err({
      code: "platform_unavailable",
      detail: "The platform cannot be reached.",
      cause: verification.cause,
    });
  }
  if (verification.status === "invalid" || verification.claims.tenantId === undefined)
    return err(UNAUTHENTICATED);
  const caller = callerOf(verification.claims, verification.claims.tenantId);
  findRequestState(event)?.fields.identifyCaller(caller);
  // h3 keeps the data of a request in the context of its event, which it hands out to be written.
  Object.assign(event.context, { [PLATFORM_CALLER_KEY]: caller } satisfies H3EventContext);
  return ok(caller);
}

/** The caller named by the claims of a verified platform JWT; a product serves only tenants. */
function callerOf(claims: IPlatformJwtClaims, tenantId: string): IPlatformCaller {
  return {
    sub: claims.sub,
    tenantId,
    ...(claims.act === undefined ? {} : { act: claims.act }),
    clientId: claims.client_id,
  };
}
