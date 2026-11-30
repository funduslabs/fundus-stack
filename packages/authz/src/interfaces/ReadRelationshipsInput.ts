import type { Consistency } from "./Consistency.ts";
import type { ReadRelationshipsFilter } from "./ReadRelationshipsFilter.ts";

/**
 * Relationships to read.
 */
export interface ReadRelationshipsInput {
  /** Which relationships. */
  readonly filter: ReadRelationshipsFilter;
  /** Freshness of the read; minimize latency when omitted. */
  readonly consistency?: Consistency;
}
