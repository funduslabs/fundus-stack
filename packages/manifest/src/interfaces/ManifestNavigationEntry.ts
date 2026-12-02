import type { FundusManifest } from "./FundusManifest.ts";

/**
 * A navigation entry of a manifest, with its children.
 */
export type ManifestNavigationEntry = FundusManifest["navigation"][number];
