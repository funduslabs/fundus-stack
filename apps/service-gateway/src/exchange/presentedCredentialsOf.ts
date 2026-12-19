import { readBearerToken, readCookie, SESSION_COOKIE_NAMES } from "@fundusstack/server";
import type { IPresentedCredential } from "./interfaces/IPresentedCredential.ts";

/** Prefix of the access tokens of service accounts. */
const SERVICE_ACCOUNT_TOKEN_PREFIX = "fcat_";

/** Prefix of the OAuth access tokens of users, which only products take. */
const OAUTH_ACCESS_TOKEN_PREFIX = "foat_";

/**
 * The session cookies and opaque tokens of a request that the gateway
 * exchanges for a JWT, in the order it tries them: the user session, the
 * operator session (not to a product), the access token of a service
 * account, and to a product an OAuth access token.
 *
 * @param request - The request with its cookies and `Authorization`.
 * @param receiver - Whether the request goes to the platform or to a product, which take different credentials.
 * @returns The credentials in that order; empty when the request carries none.
 */
export function presentedCredentialsOf(
  request: Request,
  receiver: "platform" | "product",
): IPresentedCredential[] {
  const credentials: IPresentedCredential[] = [];
  const session = cookieOf(request, SESSION_COOKIE_NAMES.user);
  if (session !== undefined) credentials.push({ kind: "session", value: session });
  const operator = receiver === "platform" ? cookieOf(request, SESSION_COOKIE_NAMES.operator) : undefined;
  if (operator !== undefined) credentials.push({ kind: "operator", value: operator });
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
