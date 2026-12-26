import { err, type IError, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IOAuthContext } from "../interfaces/IOAuthContext.ts";
import { isLoopbackHost } from "./isLoopbackHost.ts";
import { safeUrlOf } from "./safeUrlOf.ts";

/**
 * The URL a target named, after checking it may be called: HTTPS, no user
 * info, no fragment, no loopback host but with `isLoopbackAllowed` (plain HTTP
 * included), and accepted by the product's `isAllowedUrl`. Anything else is
 * `oauth_url_forbidden`; `what` names the URL in the message, the details
 * hold only its origin. Every other address is the way out's to check, on
 * the address it connects to.
 *
 * @param context - The client's configuration with `isLoopbackAllowed` and `isAllowedUrl`.
 * @param text - The URL text the target named.
 * @param what - What the URL is, e.g. "token endpoint", for the error message.
 * @returns The parsed URL, or `oauth_url_forbidden`.
 */
export function checkOAuthUrl(
  context: IOAuthContext,
  text: string,
  what: string,
): IResult<URL, IError<"oauth_url_forbidden">> {
  const url = URL.parse(text);
  if (url === null) return forbidden(`The ${what} is not a URL.`, text);
  const problem = problemOf(context, url);
  return problem === undefined ? ok(url) : forbidden(`The ${what} ${problem}.`, text);
}

/** Why the URL may not be called, completing "The <what> …", or `undefined`. */
function problemOf(context: IOAuthContext, url: URL): string | undefined {
  const isLoopback = isLoopbackHost(url.hostname);
  if (isLoopback && !context.isLoopbackAllowed) return "must not be a loopback address";
  if (url.protocol !== "https:" && !(url.protocol === "http:" && isLoopback)) return "must use HTTPS";
  if (url.username !== "" || url.password !== "" || url.hash !== "") {
    return "must not hold user info or a fragment";
  }
  return context.isAllowedUrl(url) ? undefined : "is not allowed";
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
