import { FundusError } from "@fundusstack/core";
import type { OAuthContext } from "./interfaces/OAuthContext.ts";
import { isInternalHost } from "./isInternalHost.ts";
import { isLoopbackHost } from "./isLoopbackHost.ts";
import { safeUrlOf } from "./safeUrlOf.ts";

/**
 * The URL a target named, after checking it may be called: HTTPS, no user
 * info, no fragment, not an internal address (loopback only with
 * `allowLoopback`, plain HTTP included), and accepted by the product's
 * `isAllowedUrl`. Anything else is `oauth_url_forbidden`; `what` names
 * the URL in the message, the details hold only its origin. Host names
 * are checked again after resolution, in `sendOAuthRequest`.
 */
export function checkOAuthUrl(context: OAuthContext, text: string, what: string): URL {
  let url: URL;
  try {
    url = new URL(text);
  } catch {
    throw forbidden(`The ${what} is not a URL.`, text);
  }
  const loopback = isLoopbackHost(url.hostname);
  if (loopback ? !context.allowLoopback : isInternalHost(url.hostname)) {
    throw forbidden(`The ${what} must not be an internal address.`, text);
  }
  if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) {
    throw forbidden(`The ${what} must use HTTPS.`, text);
  }
  if (url.username !== "" || url.password !== "" || url.hash !== "") {
    throw forbidden(`The ${what} must not hold user info or a fragment.`, text);
  }
  if (!context.isAllowedUrl(url)) throw forbidden(`The ${what} is not allowed.`, text);
  return url;
}

/** The error for a refused URL. */
function forbidden(message: string, url: string): FundusError {
  const safe = safeUrlOf(url);
  return new FundusError("oauth_url_forbidden", message, {
    status: 400,
    ...(safe === undefined ? {} : { details: { url: safe } }),
  });
}
