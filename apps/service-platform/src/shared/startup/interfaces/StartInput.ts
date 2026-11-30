import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";
import type { BackgroundWorkerStarter } from "./BackgroundWorkerStarter.ts";

/**
 * What the composition root (`src/plugin.ts`) gives `startApplication`
 * from the modules.
 */
export interface StartInput {
  /** Reads the products' manifests and writes the composed SpiceDB schema (registry); repeated every `durations.manifestRefresh`. */
  readonly refreshProducts: (context: ApplicationContext) => Promise<void>;
  /** Workers started with the outbox dispatcher once the database is migrated (webhook deliveries). */
  readonly workers: readonly BackgroundWorkerStarter[];
}
