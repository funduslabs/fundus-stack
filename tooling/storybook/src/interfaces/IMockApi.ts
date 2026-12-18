import type { RequestHandler } from "msw";

/** What the loader needs of MSW's worker (browser) or server (Vitest). */
export interface IMockApi {
  use(...handlers: readonly RequestHandler[]): void;
  resetHandlers(): void;
}

declare global {
  /** Where `setupMockApi` of `@fundusstack/storybook/vitest` leaves its server for the loader. */
  // oxlint-disable-next-line no-var -- a global property, as `globalThis` holds it
  var fundusMockApi: IMockApi | undefined;
}
