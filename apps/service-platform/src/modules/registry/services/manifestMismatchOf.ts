import { schemaFragmentProblemOf } from "@fundusstack/server-sdk/spicedb";
import { namespaceOf, satisfiesVersionRange } from "@fundusstack/platform-sdk/manifest";
import type { IProductConfig } from "../../../interfaces/IProductConfig.ts";
import type { IFundusManifest } from "@fundusstack/platform-sdk/manifest";

/**
 * Why a valid manifest does not fit the configured product and this
 * platform, or `undefined` when it does: its `slug` must be the configured
 * one, its `requiredPlatformVersion` must accept the platform's version, and
 * its SpiceDB fragment must follow the rules for fragments
 * (`schemaFragmentProblemOf`).
 *
 * @param product - The configured product.
 * @param manifest - The valid manifest that was read.
 * @param platformVersion - The version of this platform.
 * @returns Why the manifest does not fit, or `undefined` when it does.
 */
export function manifestMismatchOf(
  product: IProductConfig,
  manifest: IFundusManifest,
  platformVersion: string,
): string | undefined {
  if (manifest.slug !== product.slug) return `the manifest is of ${manifest.slug}`;
  if (!satisfiesVersionRange(manifest.requiredPlatformVersion, platformVersion)) {
    return `it needs platform ${manifest.requiredPlatformVersion}`;
  }
  return schemaFragmentProblemOf({ namespace: namespaceOf(product.slug), fragment: manifest.schema });
}
