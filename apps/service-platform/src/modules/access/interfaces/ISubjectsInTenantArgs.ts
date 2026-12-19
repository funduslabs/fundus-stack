import type { IConsistency, ISubjectReference } from "@fundusstack/authz";

/**
 * Subjects an authorisation request asks about.
 */
export interface ISubjectsInTenantArgs {
  /** The subjects, the caller's own included. */
  readonly subjects: readonly ISubjectReference[];
  /** Freshness of the reads. */
  readonly consistency: IConsistency;
}
