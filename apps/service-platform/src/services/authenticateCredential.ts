import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  readBearerToken,
  readCookie,
  type IRequestError,
  SESSION_COOKIE_NAMES,
} from "@fundusstack/server-sdk/http";
import type { IPrincipal } from "../interfaces/IPrincipal.ts";
import type { IOperationsContext } from "../interfaces/IOperationsContext.ts";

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
 *
 * @param context - The context of the request.
 * @param schemes - The security schemes the operation accepts.
 * @param audience - The audience an access token of a service account must have.
 * @returns The principal or `undefined`, or why a session could not be recorded.
 */
export async function authenticateCredential(
  context: IOperationsContext,
  schemes: ReadonlySet<string>,
  audience = "platform",
): Promise<IResult<IPrincipal | undefined, IRequestError>> {
  const userSession = await authenticateUserSession(context, schemes);
  if (!userSession.isOk) return userSession;
  const principal = userSession.value ?? (await authenticateBearer(context, schemes, audience));
  if (principal !== undefined) return ok(identified(context, principal));
  const operatorSession = await authenticateOperatorSession(context, schemes);
  if (!operatorSession.isOk || operatorSession.value === undefined) return operatorSession;
  return ok(identified(context, operatorSession.value));
}

/** Names the caller of the request in the context and returns the principal. */
function identified(context: IOperationsContext, principal: IPrincipal): IPrincipal {
  const tenantId = principal.type === "operator" ? undefined : principal.tenantId;
  context.identifyCaller({ sub: principal.id, ...(tenantId === undefined ? {} : { tenantId }) });
  return principal;
}

/** The user of a `__Host-fundus_session` cookie on a tenant host. */
async function authenticateUserSession(
  context: IOperationsContext,
  schemes: ReadonlySet<string>,
): Promise<IResult<IPrincipal | undefined, IRequestError>> {
  const token = readCookie(context.request, SESSION_COOKIE_NAMES.user);
  if (!schemes.has("sessionCookie") || context.tenant === undefined || token === undefined) {
    return ok(undefined);
  }
  return context.httpOperations.authenticateSession(context, {
    realm: { kind: "user", tenant: context.tenant },
    token,
  });
}

/** The principal of an `Authorization: Bearer` token on a tenant host, or of an operator's JWT on the operator address. */
async function authenticateBearer(
  context: IOperationsContext,
  schemes: ReadonlySet<string>,
  audience: string,
): Promise<IPrincipal | undefined> {
  const token = readBearerToken(context.request);
  const tenant = context.tenant;
  if (token === undefined) return undefined;
  if (tenant === undefined) return authenticateOperatorBearer(context, schemes, token);
  const scheme = tenantBearerSchemeOf(token);
  if (scheme === undefined || !schemes.has(scheme)) return undefined;
  if (scheme === "productJwt")
    return context.httpOperations.authenticateProductJwt(context, { tenant, token });
  if (scheme === "oauthAccessToken") {
    return context.httpOperations.authenticateOAuthAccessToken(context, { tenant, token });
  }
  return context.httpOperations.authenticateServiceAccountToken(context, { tenant, token, audience });
}

/** The operator of a JWT the gateway got for it, on the operator address. */
async function authenticateOperatorBearer(
  context: IOperationsContext,
  schemes: ReadonlySet<string>,
  token: string,
): Promise<IPrincipal | undefined> {
  const isOperatorJwt =
    JWT_PATTERN.test(token) && schemes.has("productJwt") && context.httpOperations.servesOperators(context);
  return isOperatorJwt ? context.httpOperations.authenticateOperatorJwt(context, { token }) : undefined;
}

/** The security scheme of a bearer token on a tenant host, by its form; `undefined` for a token of none. */
function tenantBearerSchemeOf(token: string): "productJwt" | "oauthAccessToken" | "bearerToken" | undefined {
  if (JWT_PATTERN.test(token)) return "productJwt";
  if (token.startsWith(OAUTH_ACCESS_TOKEN_PREFIX)) return "oauthAccessToken";
  if (token.startsWith(SERVICE_ACCOUNT_TOKEN_PREFIX)) return "bearerToken";
  return undefined;
}

/** The operator of a `__Host-fundus_operator_session` cookie on the operator address. */
async function authenticateOperatorSession(
  context: IOperationsContext,
  schemes: ReadonlySet<string>,
): Promise<IResult<IPrincipal | undefined, IRequestError>> {
  const token = readCookie(context.request, SESSION_COOKIE_NAMES.operator);
  if (
    !schemes.has("operatorSession") ||
    !context.httpOperations.servesOperators(context) ||
    token === undefined
  )
    return ok(undefined);
  return context.httpOperations.authenticateSession(context, { realm: { kind: "operator" }, token });
}
