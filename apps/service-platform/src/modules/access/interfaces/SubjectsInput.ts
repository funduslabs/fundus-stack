import type { Consistency, SubjectReference } from "../../../shared/clients/spicedb/index.ts";

/**
 * Subjects an authorisation request asks about.
 */
export interface SubjectsInput {
  /** The subjects, the caller's own included. */
  readonly subjects: readonly SubjectReference[];
  /** Freshness of the reads. */
  readonly consistency: Consistency;
}
