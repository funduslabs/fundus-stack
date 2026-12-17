import type { Language, PlatformFetch } from "@fundusstack/module-sdk";
import { createPlatformFetch } from "@fundusstack/module-sdk/host";

/** The platform's `fetch` for the screens before the console, and the last `Retry-After`. */
export interface AuthFetch {
  readonly fetch: PlatformFetch;
  /** Seconds of the `Retry-After` of the last `429`; `undefined` when it had none. */
  readonly retryAfter: () => number | undefined;
}

/**
 * The `fetch` of the sign-in, consent and invitation screens: the host's
 * platform `fetch` (same origin, session cookie, errors as `FundusError`),
 * which also keeps the `Retry-After` of a `429`, so a screen can turn the
 * action off for that long (ADR 0014).
 */
export function createAuthFetch(
  language: Language,
  send: (request: Request) => Promise<Response> = (request) => globalThis.fetch(request),
): AuthFetch {
  let retryAfter: number | undefined;
  const fetch = createPlatformFetch({
    language,
    send: async (request) => {
      const response = await send(request);
      if (response.status === 429) retryAfter = secondsOf(response.headers.get("retry-after"));
      return response;
    },
  });
  return { fetch, retryAfter: () => retryAfter };
}

/** The seconds of a `Retry-After` header (seconds or an HTTP date). */
function secondsOf(header: string | null): number | undefined {
  if (header === null) return undefined;
  const seconds = Number(header);
  if (Number.isFinite(seconds)) return Math.max(0, Math.ceil(seconds));
  const date = Date.parse(header);
  return Number.isFinite(date) ? Math.max(0, Math.ceil((date - Date.now()) / 1000)) : undefined;
}
