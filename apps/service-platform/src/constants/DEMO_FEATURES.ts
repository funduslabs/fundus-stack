import type { IManifestDemoFeature } from "@fundusstack/manifest";

/**
 * The platform's own features that are off in demos (policy § 9.9), declared
 * as a product does in its manifest. Its operations refuse them with
 * `assertFeature`.
 */
export const DEMO_FEATURES = [] as const satisfies readonly IManifestDemoFeature[];
