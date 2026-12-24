import { useProductRegistry } from "../../../clients/useProductRegistry.ts";
import { DEMO_FEATURES } from "../../../constants/DEMO_FEATURES.ts";
import { PLATFORM_SLUG } from "../../../constants/PLATFORM_SLUG.ts";

/**
 * The features that are off in demos, `<slug>.<name>`: the platform's own,
 * then those of the manifest of every installed product.
 *
 * @returns The features, in the order they are declared.
 */
export function offFeaturesOf(): string[] {
  const declared = [
    { slug: PLATFORM_SLUG, features: DEMO_FEATURES },
    ...useProductRegistry().products.map(({ slug, manifest }) => ({
      slug,
      features: manifest?.demoFeatures ?? [],
    })),
  ];
  return declared.flatMap(({ slug, features }) => features.map((feature) => `${slug}.${feature.name}`));
}
