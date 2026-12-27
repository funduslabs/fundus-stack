import { type IRequestError, toHttpError } from "@fundusstack/server-sdk/http";
import { enforceRateLimits } from "./enforceRateLimits.ts";
import type { IRateLimitedCaller } from "./interfaces/IRateLimitedCaller.ts";

/**
 * Forwards a request once it is within the rate limits of its caller at the
 * service (`enforceRateLimits`), and adds `RateLimit` and `RateLimit-Policy`
 * to the answer, unless the service sent its own, as `service-platform` does
 * with its limit of sign-ins per email address. Beyond a limit the answer is
 * `429` `rate_limited`: an OAuth error (RFC 6749 § 5.2) for an operation
 * whose errors are OAuth errors, as the operation documents it, else a
 * JSON:API error document.
 *
 * @param input - The slug of the service, the caller and whether the operation's errors are OAuth errors.
 * @param forward - Sends the request to the service.
 * @returns The answer of the service with the headers, or the OAuth `429`; throws the JSON:API `429`.
 */
export async function forwardWithinRateLimits(
  input: {
    readonly service: string;
    readonly caller: IRateLimitedCaller;
    readonly hasOAuthErrors?: boolean;
  },
  forward: () => Promise<Response>,
): Promise<Response> {
  const limited = await enforceRateLimits(input);
  if (!limited.isOk && input.hasOAuthErrors === true) return oAuthErrorOf(limited.error);
  if (!limited.isOk) throw toHttpError(limited.error);
  const answer = await forward();
  if (answer.headers.has("ratelimit") || Object.keys(limited.value).length === 0) return answer;
  const headers = new Headers(answer.headers);
  for (const [name, value] of Object.entries(limited.value)) headers.set(name, value);
  return new Response(answer.body, { status: answer.status, statusText: answer.statusText, headers });
}

/** The `429` of an OAuth or OpenID Connect endpoint, with the headers of the limits. */
function oAuthErrorOf(error: IRequestError): Response {
  return Response.json(
    { error: "rate_limited", error_description: error.detail },
    {
      status: 429,
      headers: { ...error.headers, "cache-control": "no-store", "content-type": "application/json" },
    },
  );
}
