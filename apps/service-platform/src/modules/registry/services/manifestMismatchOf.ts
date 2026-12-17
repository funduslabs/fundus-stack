import { schemaFragmentProblemOf } from "@fundusstack/authz";
import { namespaceOf, satisfiesVersionRange } from "@fundusstack/manifest";
import type { ProductConfig } from "../../../shared/products/interfaces/ProductConfig.ts";
import type { ProductManifest } from "../../../shared/products/interfaces/ProductManifest.ts";

/**
 * Why a valid manifest does not fit the configured product and this
 * platform, or `undefined` when it does (ADR G-0016 §6.1): its `slug`
 * must be the configured one, its `requiredPlatformVersion` must accept the platform's
 * version, and its SpiceDB fragment must follow ADR G-0011 §7.2 and §7.4.6
 * (`schemaFragmentProblemOf`).
 */
export function manifestMismatchOf(
  product: ProductConfig,
  manifest: ProductManifest,
  platformVersion: string,
): string | undefined {
  if (manifest.slug !== product.slug) return `the manifest is of ${manifest.slug}`;
  if (!satisfiesVersionRange(manifest.requiredPlatformVersion, platformVersion)) {
    return `it needs platform ${manifest.requiredPlatformVersion}`;
  }
  return schemaFragmentProblemOf({ namespace: namespaceOf(product.slug), fragment: manifest.schema });
}
