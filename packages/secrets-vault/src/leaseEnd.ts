/**
 * When a lease ends (epoch milliseconds): after its duration, but no later
 * than the token that issued it, because Vault revokes a token's leases
 * with the token.
 *
 * @param seconds - The lease duration Vault reported, in seconds.
 * @param tokenExpiresAt - When the issuing token expires, in epoch milliseconds; absent when it does not.
 * @returns The end of the lease in epoch milliseconds.
 */
export function leaseEnd(seconds: number, tokenExpiresAt: number | undefined): number {
  const end = Date.now() + seconds * 1000;
  return tokenExpiresAt === undefined ? end : Math.min(end, tokenExpiresAt);
}
