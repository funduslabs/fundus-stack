import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { IMockApi } from "../interfaces/IMockApi.ts";
import { startWorker } from "../services/startWorker.ts";

/** MSW's service worker in the browser, started once. */
export const useMockServiceWorker: IMemoized<Promise<IMockApi>> = memoize(startWorker);
