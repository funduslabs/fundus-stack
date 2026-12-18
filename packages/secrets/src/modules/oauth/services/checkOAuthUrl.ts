import { err, type IError, type IResult, ok } from "@fundusstack/core";
import type { OAuthContext } from "../interfaces/OAuthContext.ts";
import { isInternalHost } from "./isInternalHost.ts";
import { isLoopbackHost } from "./isLoopbackHost.ts";
import { safeUrlOf } from "./safeUrlOf.ts";

/**
 * The URL a target named, after checking it may be called: HTTPS, no user
 * info, no fragment, not an internal address (loopback only with
 * `allowLoopback`, plain HTTP included; with `wayOut`, the gateway checks
 * every other address when it connects), and accepted by the product's
 * `isAllowedUrl`. Anything else is `oauth_url_forbidden`; `what` names
 * the URL in the message, the details hold only its origin. Host names
 * are checked again after resolution, in `sendOAuthRequest`.
 */
export function checkOAuthUrl(
  context: OAuthContext,
  text: string,
  what: string,
): IResult<URL, IError<"oauth_url_forbidden">> {
  const url = URL.parse(text);
  if (url === null) return forbidden(`The ${what} is not a URL.`, text);
  const loopback = isLoopbackHost(url.hostname);
  // With a way out, the gateway decides which addresses are reached, private ones included.
  const isRefused = loopback
    ? !context.allowLoopback
    : context.wayOut === undefined && isInternalHost(url.hostname);
  if (isRefused) {
    return forbidden(`The ${what} must not be an internal address.`, text);
  }
  if (url.protocol !== "https:" && !(url.protocol === "http:" && loopback)) {
    return forbidden(`The ${what} must use HTTPS.`, text);
  }
  if (url.username !== "" || url.password !== "" || url.hash !== "") {
    return forbidden(`The ${what} must not hold user info or a fragment.`, text);
  }
  if (!context.isAllowedUrl(url)) return forbidden(`The ${what} is not allowed.`, text);
  return ok(url);
}

/** The error for a refused URL. */
function forbidden(detail: string, url: string): IResult<never, IError<"oauth_url_forbidden">> {
  const safe = safeUrlOf(url);
  return err({
    code: "oauth_url_forbidden",
    detail,
    ...(safe === undefined ? {} : { cause: { url: safe } }),
  });
}
