import type { RequestHandler } from "msw";

/** What `mockApiLoader` needs of MSW's worker (browser) or server (Vitest). */
export interface IMockApi {
  use(...handlers: RequestHandler[]): void;
  resetHandlers(): void;
}
