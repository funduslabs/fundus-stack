import { readBearerToken, readCookie, SESSION_COOKIE_NAMES } from "@fundusstack/server-sdk/http";
import type { IPresentedCredential } from "./interfaces/IPresentedCredential.ts";

/** Prefix of the access tokens of service accounts. */
const SERVICE_ACCOUNT_TOKEN_PREFIX = "fcat_";

/** Prefix of the OAuth access tokens of users, which only products take. */
const OAUTH_ACCESS_TOKEN_PREFIX = "foat_";

/**
 * The session cookies and opaque tokens of a request that the gateway
 * exchanges for a JWT, in the order it tries them: the user session, the
 * operator session (not to a product), the access token of a service
 * account, and to a product an OAuth access token. To a service of the
 * operators (`operatorService`) only the operator session.
 *
 * @param request - The request with its cookies and `Authorization`.
 * @param receiver - Whether the request goes to the platform, a product or a service of the operators, which take different credentials.
 * @returns The credentials in that order; empty when the request carries none.
 */
export function presentedCredentialsOf(
  request: Request,
  receiver: "platform" | "product" | "operatorService",
): IPresentedCredential[] {
  const operator = receiver === "product" ? undefined : cookieOf(request, SESSION_COOKIE_NAMES.operator);
  const operatorCredentials: IPresentedCredential[] =
    operator === undefined ? [] : [{ kind: "operator", value: operator }];
  if (receiver === "operatorService") return operatorCredentials;
  const credentials: IPresentedCredential[] = [];
  const session = cookieOf(request, SESSION_COOKIE_NAMES.user);
  if (session !== undefined) credentials.push({ kind: "session", value: session });
  credentials.push(...operatorCredentials);
  const token = readBearerToken(request);
  if (token?.startsWith(SERVICE_ACCOUNT_TOKEN_PREFIX) === true)
    credentials.push({ kind: "bearer", value: token });
  if (receiver === "product" && token?.startsWith(OAUTH_ACCESS_TOKEN_PREFIX) === true) {
    credentials.push({ kind: "oauth", value: token });
  }
  return credentials;
}

/** A session cookie of a request; a cookie that cannot be decoded is none. */
function cookieOf(request: Request, name: string): string | undefined {
  try {
    return readCookie(request, name);
  } catch {
    return undefined;
  }
}
