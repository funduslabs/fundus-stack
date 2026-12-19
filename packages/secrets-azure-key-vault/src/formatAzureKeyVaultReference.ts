import type { AzureKeyVaultSecretReference } from "./interfaces/AzureKeyVaultSecretReference.ts";

/**
 * Writes a reference as text, the inverse of `parseAzureKeyVaultReference`.
 *
 * @param reference - The parsed reference.
 * @returns The reference as `azkv://` text.
 */
export function formatAzureKeyVaultReference(reference: AzureKeyVaultSecretReference): string {
  const version = reference.version === undefined ? "" : `/${reference.version}`;
  return `azkv://${reference.vault}/${reference.secret}${version}`;
}
