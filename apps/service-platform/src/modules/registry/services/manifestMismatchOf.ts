import { schemaFragmentProblemOf } from "@funduslabs/authz";
import { satisfiesVersionRange } from "@funduslabs/manifest";
import { isPlatformEventNamespace } from "../../../config/isPlatformEventNamespace.ts";
import type { ProductConfig, ProductManifest } from "../../../shared/products/index.ts";
import { namespaceOf } from "../../../shared/products/index.ts";

/**
 * Why a valid manifest does not fit the configured product and this
 * platform, or `undefined` when it does (ADR G-0016 §6.1): its id must be
 * the slug, its `requiredPlatformVersion` must accept the platform's
 * version, its event prefix must not be reserved for platform events (ADR
 * G-0014 as amended), and its SpiceDB fragment must follow ADR G-0011
 * §7.2 and §7.4.6 (`schemaFragmentProblemOf`). Prefixes held by other
 * products are checked across all products by `claimEventPrefixes`.
 */
export function manifestMismatchOf(
  product: ProductConfig,
  manifest: ProductManifest,
  platformVersion: string,
): string | undefined {
  if (manifest.id !== product.slug) return `the manifest is of ${manifest.id}`;
  if (!satisfiesVersionRange(manifest.requiredPlatformVersion, platformVersion)) {
    return `it needs platform ${manifest.requiredPlatformVersion}`;
  }
  if (isPlatformEventNamespace(manifest.eventPrefix)) {
    return `the event prefix ${manifest.eventPrefix} is reserved for the platform`;
  }
  return schemaFragmentProblemOf({ namespace: namespaceOf(product.slug), fragment: manifest.schema });
}
