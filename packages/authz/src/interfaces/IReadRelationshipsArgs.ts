import type { IConsistency } from "./IConsistency.ts";
import type { IReadRelationshipsFilter } from "./IReadRelationshipsFilter.ts";

/**
 * Relationships to read.
 */
export interface IReadRelationshipsArgs {
  /** Which relationships. */
  readonly filter: IReadRelationshipsFilter;
  /** Freshness of the read; minimize latency when omitted. */
  readonly consistency?: IConsistency;
}
