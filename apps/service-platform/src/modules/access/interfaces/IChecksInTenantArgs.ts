import type { IConsistency, IObjectReference, ISubjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * The subjects and resources of permission checks, as SpiceDB stores them.
 */
export interface IChecksInTenantArgs {
  /** The subject of each check, `undefined` for a caller without a subject. */
  readonly subjects: readonly (ISubjectReference | undefined)[];
  /** The resource of each check. */
  readonly resources: readonly IObjectReference[];
  /** Freshness of the reads. */
  readonly consistency: IConsistency;
}
