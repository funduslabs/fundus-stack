import { FundusError } from "@funduslabs/core";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";

/** Hosts plain HTTP is allowed to, for local development and tests. */
const LOOPBACK_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

/**
 * The URL a target named, after checking it may be called: HTTPS (plain
 * HTTP only to loopback), no user info, no fragment, and accepted by the
 * product's `isAllowedUrl`. Anything else is `oauth_url_forbidden`; `what`
 * names the URL in the message, the URL itself is in the details.
 */
export function checkOAuthUrl(context: OAuthContext, text: string, what: string): URL {
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    throw forbidden(`The ${what} is not a URL.`, text);
  }
  const secure = url.protocol === "https:" || (url.protocol === "http:" && LOOPBACK_HOSTS.has(url.hostname));
  if (!secure) throw forbidden(`The ${what} must use HTTPS.`, text);
  if (url.username !== "" || url.password !== "" || url.hash !== "") {
    throw forbidden(`The ${what} must not hold user info or a fragment.`, text);
  }
  if (!context.isAllowedUrl(url)) throw forbidden(`The ${what} is not allowed.`, text);
  return url;
}

/** The error for a refused URL. */
function forbidden(message: string, url: string): FundusError {
  return new FundusError("oauth_url_forbidden", message, { status: 400, details: { url } });
}
