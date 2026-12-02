import type { VaultLease } from "./VaultLease.ts";

/**
 * Every field of a dynamic secret under one lease, such as the `username`
 * and `password` of one database login.
 */
export interface DynamicSecret {
  /** The fields of the secret. Never log them; see `redactSecrets`. */
  readonly data: Readonly<Record<string, string>>;
  /** The lease that keeps the secret valid. */
  readonly lease: VaultLease;
}
