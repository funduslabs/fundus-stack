/**
 * A field of a HashiCorp Vault secret, written
 * `vault://<mount>/<path>[?version=<n>]#<field>`.
 */
export interface IVaultSecretReference {
  /** The scheme that tells this reference from an Azure Key Vault reference. */
  readonly scheme: "vault";
  /** The secrets engine mount, e.g. `secret` or `database`. */
  readonly mount: string;
  /** The path below the mount, segments joined by `/`. */
  readonly path: string;
  /** The field of the secret's data. */
  readonly field: string;
  /** A fixed version of a KV v2 secret (1 or more); without one the current version. */
  readonly version?: number;
}
