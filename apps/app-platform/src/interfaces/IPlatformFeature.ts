import type { PLATFORM_FEATURES } from "../constants/PLATFORM_FEATURES.ts";

/** What has the name of a feature of the platform that is off in demos. */
export interface IPlatformFeature {
  /** The name of the feature. */
  readonly feature: (typeof PLATFORM_FEATURES)[keyof typeof PLATFORM_FEATURES];
}
