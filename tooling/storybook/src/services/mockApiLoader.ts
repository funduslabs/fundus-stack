import type { MockApi } from "../interfaces/MockApi.ts";
import type { MockApiParameter } from "../interfaces/MockApiParameter.ts";
import { handlersOf } from "./handlersOf.ts";
import { isApiFrame } from "./isApiFrame.ts";

let started: Promise<MockApi> | undefined;

/** MSW's service worker, served by `mockServiceWorker()` of `@fundusstack/storybook/main`. */
async function startWorker(): Promise<MockApi> {
  const { setupWorker } = await import("msw/browser");
  const worker = setupWorker();
  await worker.start({
    quiet: true,
    // Relative, so a static Storybook works below any path (a CI artifact, a preview deployment).
    serviceWorker: { url: "./mockServiceWorker.js" },
    onUnhandledFrame: (unhandled) => {
      if (isApiFrame(unhandled)) unhandled.defaults.warn();
    },
  });
  return worker;
}

/**
 * A Storybook loader (`loaders` of `.storybook/preview.tsx`) that answers
 * the story's API requests with `parameters.mockApi.handlers`, through
 * MSW: in the browser with its service worker, started once, in Vitest
 * with the server of `setupMockApi`. Every story starts with only its own
 * handlers. A request below `/api/` that no handler answers gets a warning
 * in Storybook and fails the test in Vitest.
 */
export async function mockApiLoader(context: { readonly parameters: Record<string, unknown> }): Promise<{}> {
  const api = globalThis.fundusMockApi ?? (await (started ??= startWorker()));
  api.resetHandlers();
  const handlers = handlersOf(context.parameters["mockApi"] as MockApiParameter | undefined);
  if (handlers.length > 0) api.use(...handlers);
  return {};
}
