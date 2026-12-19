import type { IMockApiParameter } from "../interfaces/IMockApiParameter.ts";
import { handlersOf } from "./handlersOf.ts";
import { useMockServiceWorker } from "../clients/useMockServiceWorker.ts";

/**
 * A Storybook loader (`loaders` of `.storybook/preview.tsx`) that answers
 * the story's API requests with `parameters.mockApi.handlers`, through
 * MSW: in the browser with its service worker, started once, in Vitest
 * with the server of `setupMockApi`. Every story starts with only its own
 * handlers. A request below `/api/` that no handler answers gets a warning
 * in Storybook and fails the test in Vitest.
 *
 * @param context - The loader context of the story; only its `parameters.mockApi` is read.
 * @returns An empty object, since the loader adds nothing to the story's context.
 */
export async function mockApiLoader(context: {
  readonly parameters: { readonly mockApi?: IMockApiParameter };
}): Promise<{}> {
  const api = globalThis.fundusMockApi ?? (await useMockServiceWorker());
  api.resetHandlers();
  const handlers = handlersOf(context.parameters.mockApi);
  if (handlers.length > 0) api.use(...handlers);
  return {};
}
