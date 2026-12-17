import { readBearerToken, readCookie, sessionCookieNames } from "@fundusstack/server";
import type { Principal } from "../../interfaces/Principal.ts";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";

/** Prefix of the OAuth access tokens of users. */
const OAUTH_ACCESS_TOKEN_PREFIX = "foat_";

/** Prefix of the access tokens of service accounts, which they get with `client_credentials`. */
const SERVICE_ACCOUNT_TOKEN_PREFIX = "fcat_";

/** A compact JWT: three base64url parts. */
const JWT_PATTERN = /^[\w-]+\.[\w-]+\.[\w-]+$/u;

/**
 * The principal of the first credential of the request that one of the
 * accepted security schemes allows and that checks out: the user session
 * cookie, a bearer token (a platform JWT for `productJwt`, an OAuth access
 * token `foat_…` for `oauthAccessToken`, the access token `fcat_…` of a
 * service account for `bearerToken`) on a tenant host, or the operator
 * session cookie or the JWT the gateway got for it (`productJwt`) on the
 * operator address. `undefined` when there is none.
 * A credential of another tenant is not found in this tenant, and an access
 * token of a service account only works for the `audience` it was issued
 * for (the platform's own API by default, or the slug of a product).
 */
export async function authenticateCredential(
  context: RequestContext,
  schemes: ReadonlySet<string>,
  audience = "platform",
): Promise<Principal | undefined> {
  const principal =
    (await authenticateUserSession(context, schemes)) ??
    (await authenticateBearer(context, schemes, audience)) ??
    (await authenticateOperatorSession(context, schemes));
  if (principal !== undefined) {
    const tenantId = principal.type === "operator" ? undefined : principal.tenantId;
    context.identifyCaller({ sub: principal.id, ...(tenantId === undefined ? {} : { tenantId }) });
  }
  return principal;
}

/** The user of a `__Host-fundus_session` cookie on a tenant host. */
async function authenticateUserSession(
  context: RequestContext,
  schemes: ReadonlySet<string>,
): Promise<Principal | undefined> {
  const token = readCookie(context.request, sessionCookieNames.user);
  if (!schemes.has("sessionCookie") || context.tenant === undefined || token === undefined) return undefined;
  return context.httpOperations.authenticateSession(context, {
    realm: { kind: "user", tenant: context.tenant },
    token,
  });
}

/** The principal of an `Authorization: Bearer` token on a tenant host, or of an operator's JWT on the operator address. */
async function authenticateBearer(
  context: RequestContext,
  schemes: ReadonlySet<string>,
  audience: string,
): Promise<Principal | undefined> {
  const token = readBearerToken(context.request);
  const tenant = context.tenant;
  if (token === undefined) return undefined;
  if (tenant === undefined) {
    const isOperatorJwt =
      JWT_PATTERN.test(token) && schemes.has("productJwt") && context.httpOperations.servesOperators(context);
    return isOperatorJwt ? context.httpOperations.authenticateOperatorJwt(context, { token }) : undefined;
  }
  if (JWT_PATTERN.test(token)) {
    return schemes.has("productJwt")
      ? context.httpOperations.authenticateProductJwt(context, { tenant, token })
      : undefined;
  }
  if (token.startsWith(OAUTH_ACCESS_TOKEN_PREFIX)) {
    return schemes.has("oauthAccessToken")
      ? context.httpOperations.authenticateOAuthAccessToken(context, { tenant, token })
      : undefined;
  }
  if (token.startsWith(SERVICE_ACCOUNT_TOKEN_PREFIX)) {
    return schemes.has("bearerToken")
      ? context.httpOperations.authenticateServiceAccountToken(context, { tenant, token, audience })
      : undefined;
  }
  return undefined;
}

/** The operator of a `__Host-fundus_operator_session` cookie on the operator address. */
async function authenticateOperatorSession(
  context: RequestContext,
  schemes: ReadonlySet<string>,
): Promise<Principal | undefined> {
  const token = readCookie(context.request, sessionCookieNames.operator);
  if (
    !schemes.has("operatorSession") ||
    !context.httpOperations.servesOperators(context) ||
    token === undefined
  )
    return undefined;
  return context.httpOperations.authenticateSession(context, { realm: { kind: "operator" }, token });
}
