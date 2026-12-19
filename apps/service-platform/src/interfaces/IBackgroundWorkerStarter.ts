import type { IWorkContext } from "./IWorkContext.ts";
import type { IBackgroundWorker } from "./IBackgroundWorker.ts";

/**
 * Starts a module's background worker.
 */
export interface IBackgroundWorkerStarter {
  (context: IWorkContext): IBackgroundWorker;
}
