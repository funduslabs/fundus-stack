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
