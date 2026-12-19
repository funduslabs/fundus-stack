/**
 * A secret in Azure Key Vault, written `azkv://<vault>/<secret>[/<version>]`.
 */
export interface AzureKeyVaultSecretReference {
  /** The scheme of the reference. */
  readonly scheme: "azkv";
  /** The vault name (`<vault>.vault.azure.net`). */
  readonly vault: string;
  /** The secret name. */
  readonly secret: string;
  /** A fixed version (32 hex characters); without one the current version. */
  readonly version?: string;
}
