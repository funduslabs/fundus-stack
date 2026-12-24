import { useFeature } from "@fundusstack/module-sdk";
import type { IPlatformFeature } from "../interfaces/IPlatformFeature.ts";

/**
 * Whether a feature of the platform is off because the organization is a
 * demo. Only for hiding controls, whose place `FeatureOffNotice` takes: the
 * API refuses the feature itself, also while the platform does not say
 * whether it is a demo.
 *
 * @param feature The name of the feature.
 * @returns Whether the page must not offer it.
 */
export function useIsFeatureOff(feature: IPlatformFeature["feature"]): boolean {
  return useFeature(feature).status === "off";
}
