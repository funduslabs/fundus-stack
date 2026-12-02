/**
 * A lease of a dynamic secret.
 */
export interface VaultLease {
  /** Id of the lease, e.g. `database/creds/readonly/<id>`. */
  readonly id: string;
  /** Whether the lease can be renewed before `expiresAt`. */
  readonly renewable: boolean;
  /** When Vault revokes the secret unless the lease is renewed. */
  readonly expiresAt: Date;
}
