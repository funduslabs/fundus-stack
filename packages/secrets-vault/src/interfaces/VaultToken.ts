/**
 * A Vault token from a login.
 */
export interface VaultToken {
  /** The token. */
  readonly token: string;
  /** When to log in again (epoch milliseconds); absent: the token does not expire. */
  readonly renewAt?: number;
  /** When Vault revokes the token and every lease issued with it (epoch milliseconds); absent: unknown. */
  readonly expiresAt?: number;
}
