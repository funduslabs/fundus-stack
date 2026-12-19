/**
 * When a lease ends (epoch milliseconds): after its duration, but no later
 * than the token that issued it, because Vault revokes a token's leases
 * with the token.
 */
export function leaseEnd(seconds: number, tokenExpiresAt: number | undefined): number {
  const end = Date.now() + seconds * 1000;
  return tokenExpiresAt === undefined ? end : Math.min(end, tokenExpiresAt);
}
