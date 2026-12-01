/**
 * A field of a HashiCorp Vault secret, written
 * `vault://<mount>/<path>#<field>`.
 */
export interface VaultSecretReference {
  readonly scheme: "vault";
  /** The secrets engine mount, e.g. `secret` or `database`. */
  readonly mount: string;
  /** The path below the mount, segments joined by `/`. */
  readonly path: string;
  /** The field of the secret's data. */
  readonly field: string;
}

/**
 * A secret in Azure Key Vault, written `azkv://<vault>/<secret>[/<version>]`.
 */
export interface AzureKeyVaultSecretReference {
  readonly scheme: "azkv";
  /** The vault name (`<vault>.vault.azure.net`). */
  readonly vault: string;
  /** The secret name. */
  readonly secret: string;
  /** A fixed version (32 hex characters); without one the current version. */
  readonly version?: string;
}

/**
 * A reference to a secret held in an external store. Configuration and
 * records keep the reference, never the value; a `SecretProvider`
 * resolves it at runtime.
 */
export type SecretReference = VaultSecretReference | AzureKeyVaultSecretReference;

/** The schemes of secret references. */
export type SecretScheme = SecretReference["scheme"];
