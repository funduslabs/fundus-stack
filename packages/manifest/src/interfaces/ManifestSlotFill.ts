import type { FundusManifest } from "./FundusManifest.ts";

/**
 * What a product's remote renders into a slot (ADR G-0016 §7.2).
 */
export type ManifestSlotFill = FundusManifest["slots"]["fills"][number];
