import type { IFundusManifest, IManifestSecret } from "@fundusstack/platform-sdk/manifest";

/**
 * The secrets a service declares in its manifest, for an admin to bind.
 *
 * @param manifest - The manifest, if one is known. One stored before manifests declared secrets has none.
 * @returns The declared secrets.
 */
export function declaredSecretsAttributeOf(
  manifest: Partial<Pick<IFundusManifest, "secrets">> | null | undefined,
): readonly IManifestSecret[] {
  return manifest?.secrets ?? [];
}
