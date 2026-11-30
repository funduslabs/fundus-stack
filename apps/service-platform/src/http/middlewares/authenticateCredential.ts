import {
  authenticateProductJwt,
  authenticateSession,
  authenticateToken,
  type Principal,
  servesOperators,
  sessionCookieNames,
} from "../../modules/identity/index.ts";
import { authenticateOAuthAccessToken } from "../../modules/oauth/index.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { readCookie } from "../cookies/readCookie.ts";
import { readBearerToken } from "./readBearerToken.ts";

/** Prefix of OAuth access tokens. */
const OAUTH_ACCESS_TOKEN_PREFIX = "foat_";

/** A compact JWT: three base64url parts. */
const JWT_PATTERN = /^[\w-]+\.[\w-]+\.[\w-]+$/u;

/**
 * The principal of the first credential of the request that one of the
 * accepted security schemes allows and that checks out: the user session
 * cookie, a bearer token (a platform JWT for `productJwt`, an OAuth access
 * token `foat_…` for `oauthAccessToken`, else a personal access token or
 * API token) on a tenant host, or the operator session
 * cookie on the base host. `undefined` when there is none. A credential
 * of another tenant is not found in this tenant.
 */
export async function authenticateCredential(
  context: RequestContext,
  schemes: ReadonlySet<string>,
): Promise<Principal | undefined> {
  return (
    (await authenticateUserSession(context, schemes)) ??
    (await authenticateBearer(context, schemes)) ??
    (await authenticateOperatorSession(context, schemes))
  );
}

/** The user of a `fundus_session` cookie on a tenant host. */
async function authenticateUserSession(
  context: RequestContext,
  schemes: ReadonlySet<string>,
): Promise<Principal | undefined> {
  const token = readCookie(context.request, sessionCookieNames.user);
  if (!schemes.has("sessionCookie") || context.tenant === undefined || token === undefined) return undefined;
  return authenticateSession(context, { realm: { kind: "user", tenant: context.tenant }, token });
}

/** The principal of an `Authorization: Bearer` token on a tenant host. */
async function authenticateBearer(
  context: RequestContext,
  schemes: ReadonlySet<string>,
): Promise<Principal | undefined> {
  const token = readBearerToken(context.request);
  const tenant = context.tenant;
  if (tenant === undefined || token === undefined) return undefined;
  if (JWT_PATTERN.test(token)) {
    return schemes.has("productJwt") ? authenticateProductJwt(context, { tenant, token }) : undefined;
  }
  if (token.startsWith(OAUTH_ACCESS_TOKEN_PREFIX)) {
    return schemes.has("oauthAccessToken")
      ? authenticateOAuthAccessToken(context, { tenant, token })
      : undefined;
  }
  return schemes.has("bearerToken") ? authenticateToken(context, { tenant, token }) : undefined;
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
