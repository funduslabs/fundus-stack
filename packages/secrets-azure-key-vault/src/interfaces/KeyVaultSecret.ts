/**
 * One version of a Key Vault secret, as read and cached.
 */
export interface KeyVaultSecret {
  /** The value. */
  readonly value: string;
  /** The version id. */
  readonly version: string;
  /** When the secret expires (epoch milliseconds), from its `exp` attribute. */
  readonly expiresAt?: number | undefined;
}
