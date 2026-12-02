import type { FundusManifest } from "./FundusManifest.ts";

/**
 * A plugin slot a product renders (ADR G-0016 §7.1).
 */
export type ManifestSlotOffer = FundusManifest["slots"]["offers"][number];
