import type { FundusManifest } from "./FundusManifest.ts";

/**
 * A tenant-wide permission a product declares besides `<slug>.use`.
 */
export type ManifestPermission = FundusManifest["permissions"][number];
