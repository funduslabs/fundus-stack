import type { PlatformFetch } from "./Platform.ts";

/** What a URL source gets to load its addresses. */
export interface ILoadUrlSourceArgs {
  /** The `fetch` of the platform, bound to the tenant origin. */
  readonly fetch: PlatformFetch;
  /** Aborted once nobody waits for the addresses any more. */
  readonly signal: AbortSignal;
}
