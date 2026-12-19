import { setupServer, type SetupServer } from "msw/node";
import { afterAll, beforeAll } from "vitest";
import type { IMockApi } from "../interfaces/IMockApi.ts";
import { isApiFrame } from "./isApiFrame.ts";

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
 *
 * @returns The MSW server, to add handlers to in a test.
 */
export function setupMockApi(): SetupServer {
  const server = setupServer();
  const mockApi: IMockApi = server;
  globalThis.fundusMockApi = mockApi;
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
