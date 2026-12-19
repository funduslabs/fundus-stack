/**
 * A reference to a field of a secret in the vault of a tenant, written
 * `vault://<mount>/<path>[?version=<n>]#<field>`. Configuration and records
 * keep the reference, never the value; the secret provider resolves it at
 * runtime (`createSecretProviderClient`).
 */
export interface ISecretReference {
  /** The scheme of the reference. */
  readonly scheme: "vault";
  /** The secrets engine mount, e.g. `secret` or `kv`. */
  readonly mount: string;
  /** The path below the mount, segments joined by `/`. */
  readonly path: string;
  /** The field of the secret's data. */
  readonly field: string;
  /** A fixed version of the secret (1 or more); without one the current version. */
  readonly version?: number;
}
