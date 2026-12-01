import type { Relationship } from "./Relationship.ts";

/**
 * A relationship as SpiceDB stores it, with its expiry when it has one.
 */
export interface StoredRelationship extends Relationship {
  /** When the relationship expires (RFC 3339). */
  readonly expiresAt?: string;
}
