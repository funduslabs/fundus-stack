/**
 * A secret value read from Vault, with what the caller needs to cache and
 * renew it.
 */
export interface VaultResolvedSecret {
  /** The secret value. Never log it; see `redactSecrets` of `@fundusstack/secrets`. */
  readonly value: string;
  /** Version of a KV v2 secret. */
  readonly version?: string;
  /** When the value stops being valid; resolve again before. Absent: no known expiry. */
  readonly expiresAt?: Date;
  /** The lease of a dynamic secret, for renewing or revoking it. */
  readonly lease?: {
    /** Id of the lease in Vault. */
    readonly id: string;
    /** Whether the lease can be renewed before `expiresAt`. */
    readonly isRenewable: boolean;
  };
}
