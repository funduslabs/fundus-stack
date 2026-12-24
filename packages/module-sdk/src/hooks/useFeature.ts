import type { IFeature } from "../interfaces/IFeature.ts";
import { usePlatform } from "../PlatformContext.tsx";
import { usePlatformRuntime } from "./usePlatformRuntime.ts";

/**
 * Whether a feature that the module's product declares as off in demos
 * (`demoFeatures` of its manifest) is available. It only decides what the
 * interface shows; the service refuses the feature itself.
 *
 * ```tsx
 * const feature = useFeature("import_files" satisfies IDemoFeatureName);
 * if (feature.status === "off") return <FeatureOffInDemo contactUrl={feature.contactUrl} />;
 * ```
 *
 * @param name - The declared name, without the slug.
 * @returns The state of the feature for the tenant of the page.
 */
export function useFeature(name: string): IFeature {
  const { slug } = usePlatform().module;
  const { demoMode } = usePlatformRuntime();
  if (demoMode.status === "inactive") return { status: "on" };
  if (demoMode.status === "unknown") return { status: "unknown" };
  if (!demoMode.offFeatures.includes(`${slug}.${name}`)) return { status: "on" };
  return { status: "off", contactUrl: demoMode.contactUrl };
}
