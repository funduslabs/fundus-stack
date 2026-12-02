import type { FundusManifest } from "./FundusManifest.ts";

/**
 * A coarse permission the proxy checks for a path prefix.
 */
export type ManifestApiRoute = FundusManifest["apiRoutes"][number];
