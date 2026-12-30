import { MOCK_API_DELAY_MS } from "../constants/MOCK_API_DELAY_MS.ts";
import { MOCK_API_GLOBAL } from "../constants/MOCK_API_GLOBAL.ts";
import { MOCK_API_SLOW_DELAY_MS } from "../constants/MOCK_API_SLOW_DELAY_MS.ts";
import type { IMockApi } from "../interfaces/IMockApi.ts";
import type { IMockApiLoaderContext } from "../interfaces/IMockApiLoaderContext.ts";
import { createDelayHandler } from "./createDelayHandler.ts";
import { handlersOf } from "./handlersOf.ts";
import { useMockServiceWorker } from "../clients/useMockServiceWorker.ts";

/**
 * A Storybook loader (`loaders` of `.storybook/preview.tsx`) that answers
 * the story's API requests with `parameters.mockApi.handlers`, through
 * MSW: in the browser with its service worker, started once, in Vitest
 * with the server of `setupMockApi`. Every story starts with only its own
 * handlers. A request below `/api/` that no handler answers gets a warning
 * in Storybook and fails the test in Vitest. With `parameters.mockApi.isDelayed`
 * every answer takes a short random time, and with the global `mockApi` set to `slow`
 * (`&globals=mockApi:slow` in the address) four seconds, to look at the loading states.
 * @param context The context of the story.
 * @returns No values for the story.
 */
export async function mockApiLoader(context: IMockApiLoaderContext): Promise<{}> {
  const server: IMockApi | undefined = Reflect.get(globalThis, MOCK_API_GLOBAL);
  const api = server ?? (await useMockServiceWorker());
  api.resetHandlers();
  const handlers = handlersOf(context.parameters.mockApi);
  if (handlers.length === 0) return {};
  const isDelayed = context.parameters.mockApi?.isDelayed ?? false;
  const range = context.globals?.["mockApi"] === "slow" ? MOCK_API_SLOW_DELAY_MS : MOCK_API_DELAY_MS;
  api.use(...(isDelayed ? [await createDelayHandler(range)] : []), ...handlers);
  return {};
}
