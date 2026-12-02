import type { IssuedLease } from "./interfaces/IssuedLease.ts";
import type { LeaseBook } from "./interfaces/LeaseBook.ts";

/** Most leases the book holds; the oldest entry goes first. */
const MAX_ENTRIES = 10_000;

/**
 * An in-memory book of issued leases. Ended leases are dropped as new ones
 * are added.
 */
export function createLeaseBook(): LeaseBook {
  const leases = new Map<string, IssuedLease>();
  return {
    remember: (leaseId, lease) => {
      const now = Date.now();
      for (const [id, entry] of leases) {
        if (entry.expiresAt <= now) leases.delete(id);
      }
      leases.delete(leaseId);
      if (leases.size >= MAX_ENTRIES) {
        const oldest = leases.keys().next();
        if (oldest.done !== true) leases.delete(oldest.value);
      }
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
