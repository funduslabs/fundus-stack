import type { IssuedLease } from "./IssuedLease.ts";

/**
 * The leases a provider issued, by lease id, so lease operations can be
 * bound to the tenant that received the lease.
 */
export interface LeaseBook {
  /** Whether another lease can be tracked; ended leases are dropped first, live ones never. */
  hasRoom(): boolean;
  /** Tracks a new lease; `false`, changing nothing, when a live lease with this id is tracked already. */
  add(leaseId: string, lease: IssuedLease): boolean;
  /** Replaces what is tracked about a lease, e.g. its new end after a renewal. */
  update(leaseId: string, lease: IssuedLease): void;
  /** The lease as issued, or `undefined` when this provider did not issue it or it ended. */
  find(leaseId: string): IssuedLease | undefined;
  /** Forgets a revoked lease. */
  forget(leaseId: string): void;
}
