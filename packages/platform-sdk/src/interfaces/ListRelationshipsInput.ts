import type { Consistency } from "./Consistency.ts";
import type { RelationshipFilter } from "./RelationshipFilter.ts";

/** Input of `authz.listRelationships`. */
export interface ListRelationshipsInput extends RelationshipFilter {
  /** Freshness of the answer; default `minimizeLatency`. */
  readonly consistency?: Consistency;
  /** Relationships per request, 1 to 1000; default the platform's (100). */
  readonly pageSize?: number;
}
