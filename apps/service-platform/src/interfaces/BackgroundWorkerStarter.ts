import type { ApplicationContext } from "./ApplicationContext.ts";
import type { BackgroundWorker } from "./BackgroundWorker.ts";

/**
 * Starts a module's background worker.
 */
export type BackgroundWorkerStarter = (context: ApplicationContext) => BackgroundWorker;
