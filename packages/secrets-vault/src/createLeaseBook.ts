import type { IssuedLease } from "./interfaces/IssuedLease.ts";
import type { LeaseBook } from "./interfaces/LeaseBook.ts";

/**
 * An in-memory book of issued leases holding at most `maxLeases` live
 * leases. A live lease is never dropped, so its tenant can always renew
 * and revoke it; ended leases are dropped when room is needed.
 *
 * @param maxLeases - The most live leases the book holds at once.
 * @returns The book, which finds, adds, updates and forgets leases by id.
 */
export function createLeaseBook(maxLeases: number): LeaseBook {
  const leases = new Map<string, IssuedLease>();

  /** Drops the leases that have ended. */
  function dropEnded(): void {
    const now = Date.now();
    for (const [id, lease] of leases) {
      if (lease.expiresAt <= now) leases.delete(id);
    }
  }

  return {
    hasRoom: () => {
      if (leases.size >= maxLeases) dropEnded();
      return leases.size < maxLeases;
    },
    add: (leaseId, lease) => {
      const known = leases.get(leaseId);
      if (known !== undefined && known.expiresAt > Date.now()) return false;
      leases.set(leaseId, lease);
      return true;
    },
    update: (leaseId, lease) => {
      leases.set(leaseId, lease);
    },
    find: (leaseId) => {
      const lease = leases.get(leaseId);
      return lease !== undefined && lease.expiresAt > Date.now() ? lease : undefined;
    },
    forget: (leaseId) => {
      leases.delete(leaseId);
    },
  };
}
