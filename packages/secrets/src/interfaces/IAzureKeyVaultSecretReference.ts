/**
 * A secret in Azure Key Vault, written `azkv://<vault>/<secret>[/<version>]`.
 */
export interface IAzureKeyVaultSecretReference {
  /** The scheme that tells this reference from a Vault reference. */
  readonly scheme: "azkv";
  /** The vault name (`<vault>.vault.azure.net`). */
  readonly vault: string;
  /** The secret name. */
  readonly secret: string;
  /** A fixed version (32 hex characters); without one the current version. */
  readonly version?: string;
}
