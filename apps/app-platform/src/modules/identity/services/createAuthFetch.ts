import type { Language, PlatformFetch } from "@fundusstack/module-sdk";
import { createPlatformFetch } from "@fundusstack/module-sdk/host";
import type { IAuthFetch } from "../interfaces/IAuthFetch.ts";
import { retryAfterSecondsOf } from "./retryAfterSecondsOf.ts";

/**
 * The `fetch` of the sign-in, consent and invitation screens: the host's
 * platform `fetch` (same origin, session cookie, errors as `FundusError`),
 * which also keeps the `Retry-After` of a `429`, so a screen can turn the
 * action off for that long (ADR 0014).
 *
 * @param language The language of the screen, for the platform's messages.
 * @param send Sends a request; the browser's `fetch` by default.
 * @returns The `fetch` and the last `Retry-After`.
 */
export function createAuthFetch(
  language: Language,
  send: (request: Request) => Promise<Response> = (request) => globalThis.fetch(request),
): IAuthFetch {
  let retryAfter: number | undefined;
  const fetch: PlatformFetch = createPlatformFetch({
    language,
    send: async (request) => {
      const response = await send(request);
      if (response.status === 429) retryAfter = retryAfterSecondsOf(response.headers.get("retry-after"));
      return response;
    },
  });
  return { fetch, retryAfter: () => retryAfter };
}
