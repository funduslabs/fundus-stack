import type { IssuedLease } from "./IssuedLease.ts";

/**
 * The leases a provider issued, by lease id, so lease operations can be
 * bound to the tenant that received the lease.
 */
export interface LeaseBook {
  /** Remembers or updates a lease. */
  remember(leaseId: string, lease: IssuedLease): void;
  /** The lease as issued, or `undefined` when this provider did not issue it or it ended. */
  find(leaseId: string): IssuedLease | undefined;
  /** Forgets a revoked lease. */
  forget(leaseId: string): void;
}
