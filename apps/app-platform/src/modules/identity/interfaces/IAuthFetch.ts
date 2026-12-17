import type { PlatformFetch } from "@fundusstack/module-sdk";

/** The platform's `fetch` for the screens without the console, and the last `Retry-After`. */
export interface IAuthFetch {
  /** The platform's `fetch`: same origin, session cookie, errors as `FundusError`. */
  readonly fetch: PlatformFetch;
  /** Seconds of the `Retry-After` of the last `429`; `undefined` when it had none. */
  readonly retryAfter: () => number | undefined;
}
