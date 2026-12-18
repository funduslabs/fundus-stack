import { type IMemoized, memoize } from "@fundusstack/core";
import type { IMockApi } from "../interfaces/IMockApi.ts";
import { isApiFrame } from "../services/isApiFrame.ts";

/** MSW's service worker, served by `mockServiceWorker()` of `@fundusstack/storybook/main`, started once. */
export const useMockServiceWorker: IMemoized<Promise<IMockApi>> = memoize(async () => {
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
});
