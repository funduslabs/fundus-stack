import { MOCK_SERVICE_WORKER } from "../constants/MOCK_SERVICE_WORKER.ts";
import type { IMockApi } from "../interfaces/IMockApi.ts";
import { isApiFrame } from "./isApiFrame.ts";

/**
 * Starts MSW's service worker, served by `mockServiceWorker()` of
 * `@fundusstack/module-sdk/storybook`. A request below `/api/` that no
 * handler answers gets a warning.
 * @returns The started worker.
 */
export async function startWorker(): Promise<IMockApi> {
  // `msw` is an optional peer: Rspack leaves the import alone, so the
  // development host of `pnpm dev` builds without it, and Vite answers a
  // missing optional peer with a module that throws only when it runs.
  const { setupWorker } = await import(/* webpackIgnore: true */ "msw/browser");
  const worker = setupWorker();
  await worker.start({
    quiet: true,
    // Relative, so a static Storybook works below any path (a CI artifact, a preview deployment).
    serviceWorker: { url: `./${MOCK_SERVICE_WORKER}` },
    onUnhandledFrame: (unhandled) => {
      if (isApiFrame(unhandled)) unhandled.defaults.warn();
    },
  });
  return worker;
}
