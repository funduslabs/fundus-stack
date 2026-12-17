import { setupServer, type SetupServer } from "msw/node";
import { afterAll, beforeAll } from "vitest";
import { MOCK_API_GLOBAL } from "../constants/MOCK_API_GLOBAL.ts";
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
 * @returns MSW's server.
 */
export function setupMockApi(): SetupServer {
  const server = setupServer();
  Reflect.set(globalThis, MOCK_API_GLOBAL, server);
  beforeAll(() =>
    server.listen({
      onUnhandledFrame: (unhandled) => {
        if (isApiFrame(unhandled)) unhandled.defaults.error();
      },
    }),
  );
  afterAll(() => {
    server.close();
    Reflect.deleteProperty(globalThis, MOCK_API_GLOBAL);
  });
  return server;
}
