import type { IConsistency, ISubjectReference } from "@fundusstack/server-sdk/spicedb";
import type { IListAuthorizedResourcesQuery } from "./IListAuthorizedResourcesQuery.ts";

/**
 * A SpiceDB lookup of the resources of one subject.
 */
export interface ILookupSubjectResourceIdsArgs {
  /** The validated query, with the resource type and the permission. */
  readonly query: IListAuthorizedResourcesQuery;
  /** Whom the lookup is about. */
  readonly subject: ISubjectReference;
  /** Freshness of the reads. */
  readonly consistency: IConsistency;
}
