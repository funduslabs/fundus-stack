import type { FundusManifest } from "./FundusManifest.ts";

/**
 * A notification template of a manifest (ADR G-0016 §6.2).
 */
export type ManifestNotification = FundusManifest["notifications"][number];
