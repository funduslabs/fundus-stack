import type { Consistency, SubjectReference } from "@fundusstack/authz";

/**
 * Subjects an authorisation request asks about.
 */
export interface SubjectsInput {
  /** The subjects, the caller's own included. */
  readonly subjects: readonly SubjectReference[];
  /** Freshness of the reads. */
  readonly consistency: Consistency;
}
