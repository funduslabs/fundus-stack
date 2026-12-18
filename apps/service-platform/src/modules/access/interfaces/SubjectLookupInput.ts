import type { Consistency, SubjectReference } from "@fundusstack/authz";
import type { ListAuthorizedResourcesQuery } from "./ListAuthorizedResourcesQuery.ts";

/**
 * A SpiceDB lookup of the resources of one subject.
 */
export interface SubjectLookupInput {
  /** The validated query, with the resource type and the permission. */
  readonly query: ListAuthorizedResourcesQuery;
  /** Whom the lookup is about. */
  readonly subject: SubjectReference;
  /** Freshness of the reads. */
  readonly consistency: Consistency;
}
