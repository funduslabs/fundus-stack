import type { FundusManifest } from "./FundusManifest.ts";

/**
 * A command a product adds to the host's command menu.
 */
export type ManifestCommand = FundusManifest["commands"][number];
