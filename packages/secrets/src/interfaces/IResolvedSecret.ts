/**
 * A secret value resolved by a `SecretProvider`, with what the caller
 * needs to cache and renew it.
 */
export interface IResolvedSecret {
  /** The secret value. Never log it; see `redactSecrets`. */
  readonly value: string;
  /** Version of the secret in its store, when the store versions secrets. */
  readonly version?: string;
  /** When the value stops being valid; resolve again before. Absent: no known expiry. */
  readonly expiresAt?: Date;
  /** The lease of a dynamic secret (Vault), for renewing or revoking it. */
  readonly lease?: {
    /** Id of the lease in the store. */
    readonly id: string;
    /** Whether the lease can be renewed before `expiresAt`. */
    readonly isRenewable: boolean;
  };
}
