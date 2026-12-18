import type { WorkContext } from "./WorkContext.ts";
import type { BackgroundWorker } from "./BackgroundWorker.ts";

/**
 * Starts a module's background worker.
 */
export type BackgroundWorkerStarter = (context: WorkContext) => BackgroundWorker;
