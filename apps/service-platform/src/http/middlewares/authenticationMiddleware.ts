import { FundusError } from "@fundusstack/core";
import {
  authenticateSession,
  authenticateToken,
  type Principal,
  servesOperators,
  sessionCookieNames,
} from "../../modules/identity/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { readCookie } from "../cookies/readCookie.ts";
import type { Middleware } from "../interfaces/Middleware.ts";
import { readBearerToken } from "./readBearerToken.ts";

/**
 * Authenticates the request with a credential its operation accepts
 * (`security` of the API document) and adds the principal to the context.
 * Public operations (`security: []`) run without one; for every other
 * operation a missing or invalid credential is `401` `unauthenticated`.
 * Accepted so far: the user session cookie and a bearer token (personal
 * access token or API token) on a tenant host, and the operator session
 * cookie on the base host. A credential of another tenant is not found in
 * this tenant and so is `401`.
 */
export const authenticationMiddleware: Middleware = async (context, next) => {
  const security = context.operation?.security;
  if (security === undefined || security.length === 0) return next(context);
  const schemes = new Set(security.flat());
  const principal =
    (await authenticateUserSession(context, schemes)) ??
    (await authenticateBearerToken(context, schemes)) ??
    (await authenticateOperatorSession(context, schemes));
  if (principal === undefined) {
    throw new FundusError("unauthenticated", "A valid credential is required.", { status: 401 });
  }
  return next({ ...context, principal });
};

/** The user of a `fundus_session` cookie on a tenant host. */
async function authenticateUserSession(
  context: RequestContext,
  schemes: ReadonlySet<string>,
): Promise<Principal | undefined> {
  const token = readCookie(context.request, sessionCookieNames.user);
  if (!schemes.has("sessionCookie") || context.tenant === undefined || token === undefined) return undefined;
  return authenticateSession(context, { realm: { kind: "user", tenant: context.tenant }, token });
}

/** The user or service account of an `Authorization: Bearer` token on a tenant host. */
async function authenticateBearerToken(
  context: RequestContext,
  schemes: ReadonlySet<string>,
): Promise<Principal | undefined> {
  const token = readBearerToken(context.request);
  if (!schemes.has("bearerToken") || context.tenant === undefined || token === undefined) return undefined;
  return authenticateToken(context, { tenant: context.tenant, token });
}

/** The operator of a `fundus_operator_session` cookie on the base host. */
async function authenticateOperatorSession(
  context: RequestContext,
  schemes: ReadonlySet<string>,
): Promise<Principal | undefined> {
  const token = readCookie(context.request, sessionCookieNames.operator);
  if (!schemes.has("operatorSession") || !servesOperators(context) || token === undefined) return undefined;
  return authenticateSession(context, { realm: { kind: "operator" }, token });
}
