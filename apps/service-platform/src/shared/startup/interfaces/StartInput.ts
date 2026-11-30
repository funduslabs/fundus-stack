import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";

/**
 * What the composition root (`src/plugin.ts`) gives `startApplication`
 * from the modules.
 */
export interface StartInput {
  /** Reads the products' manifests and writes the composed SpiceDB schema (registry); repeated every `durations.manifestRefresh`. */
  readonly refreshProducts: (context: ApplicationContext) => Promise<void>;
}
