import type { IConsistency } from "./IConsistency.ts";
import type { IRelationshipFilter } from "./IRelationshipFilter.ts";

/** Input of `authz.listRelationships`. */
export interface IListRelationshipsArgs extends IRelationshipFilter {
  /** Freshness of the answer; default `minimizeLatency`. */
  readonly consistency?: IConsistency;
  /** Relationships per request, 1 to 1000; default the platform's (100). */
  readonly pageSize?: number;
}
