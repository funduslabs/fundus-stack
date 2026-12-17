import { MOCK_API_GLOBAL } from "../constants/MOCK_API_GLOBAL.ts";
import type { IMockApi } from "../interfaces/IMockApi.ts";
import type { IMockApiLoaderContext } from "../interfaces/IMockApiLoaderContext.ts";
import { handlersOf } from "./handlersOf.ts";
import { startWorker } from "./startWorker.ts";

let started: Promise<IMockApi> | undefined;

/**
 * A Storybook loader (`loaders` of `.storybook/preview.tsx`) that answers
 * the story's API requests with `parameters.mockApi.handlers`, through
 * MSW: in the browser with its service worker, started once, in Vitest
 * with the server of `setupMockApi`. Every story starts with only its own
 * handlers. A request below `/api/` that no handler answers gets a warning
 * in Storybook and fails the test in Vitest.
 * @param context The context of the story.
 * @returns No values for the story.
 */
export async function mockApiLoader(context: IMockApiLoaderContext): Promise<{}> {
  const server: IMockApi | undefined = Reflect.get(globalThis, MOCK_API_GLOBAL);
  const api = server ?? (await (started ??= startWorker()));
  api.resetHandlers();
  const handlers = handlersOf(context.parameters.mockApi);
  if (handlers.length > 0) api.use(...handlers);
  return {};
}
