import { setupServer, type SetupServer } from "msw/node";
import { afterAll, beforeAll } from "vitest";
import { isApiFrame } from "./mockApi.ts";

/**
 * For a Vitest setup file: starts MSW's server for the tests, so
 * `mockApiLoader` answers the stories' API requests there as the service
 * worker does in Storybook, and a test can add handlers with `server.use`.
 * A request below `/api/` that no handler answers fails the test.
 *
 * ```ts
 * // vitest.setup.ts
 * export const mockApi = setupMockApi();
 * ```
 */
export function setupMockApi(): SetupServer {
  const server = setupServer();
  globalThis.fundusMockApi = server;
  beforeAll(() =>
    server.listen({
      onUnhandledFrame: (unhandled) => {
        if (isApiFrame(unhandled)) unhandled.defaults.error();
      },
    }),
  );
  afterAll(() => {
    server.close();
    globalThis.fundusMockApi = undefined;
  });
  return server;
}
