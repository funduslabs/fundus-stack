import type { RequestHandler } from "msw";

/** What `mockApiLoader` needs of MSW's worker (browser) or server (Vitest). */
export interface IMockApi {
  /** Adds request handlers in front of the existing ones. */
  use(...handlers: RequestHandler[]): void;
  /** Removes every handler added with `use`, so the next story starts clean. */
  resetHandlers(): void;
}
