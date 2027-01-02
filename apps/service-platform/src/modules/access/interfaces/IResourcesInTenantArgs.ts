import type { IConsistency, IObjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * Resources an answer of the authorisation API would name.
 */
export interface IResourcesInTenantArgs {
  /** The resources, as SpiceDB stores them. */
  readonly resources: readonly IObjectReference[];
  /** Freshness of the reads. */
  readonly consistency: IConsistency;
}
