import { type IFundusManifest, satisfiesVersionRange } from "@fundusstack/platform-sdk/manifest";

/**
 * Why a valid manifest does not fit a customer service and this platform,
 * or `undefined` when it does (`Components and deployment.md`, Manifest of a
 * service): its `slug` must be the registered one, its
 * `requiredPlatformVersion` must accept the platform's version, and it
 * declares no SpiceDB schema. Its permissions are `<slug>.<name>` by
 * construction, and `validateManifest` has checked that its notifications'
 * events start with the slug.
 *
 * @param slug - The slug the customer service is registered with.
 * @param manifest - The valid manifest that was read.
 * @param platformVersion - The version of this platform.
 * @returns Why the manifest does not fit, or `undefined` when it does.
 */
export function customerManifestMismatchOf(
  slug: string,
  manifest: IFundusManifest,
  platformVersion: string,
): string | undefined {
  if (manifest.slug !== slug) return `the manifest is of ${manifest.slug}`;
  if (!satisfiesVersionRange(manifest.requiredPlatformVersion, platformVersion)) {
    return `it needs platform ${manifest.requiredPlatformVersion}`;
  }
  if (manifest.schema.trim() !== "") return "a customer service declares no SpiceDB schema";
  return undefined;
}
