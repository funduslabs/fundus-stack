/**
 * What a provider remembers about a lease it issued.
 */
export interface IssuedLease {
  /** The tenant it was issued to; only that tenant may renew or revoke it. */
  readonly tenantId: string;
  /** When the lease ends unless renewed (epoch milliseconds). */
  readonly expiresAt: number;
  /** When the token that issued it expires (epoch milliseconds); Vault revokes the lease then. */
  readonly tokenExpiresAt?: number | undefined;
}
