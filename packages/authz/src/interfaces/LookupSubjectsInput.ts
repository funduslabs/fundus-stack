import type { Consistency } from "./Consistency.ts";
import type { ObjectReference } from "./ObjectReference.ts";

/**
 * Input of `lookupSubjects`: which subjects of a type have the permission
 * (or relation) on a resource?
 */
export interface LookupSubjectsInput {
  /** The resource, e.g. `tenant:ten_123`. */
  readonly resource: ObjectReference;
  /** A permission or relation of the resource, e.g. `owner`. */
  readonly permission: string;
  /** Object type of the subjects, e.g. `user`. */
  readonly subjectType: string;
  /** Freshness of the answer; `minimizeLatency` when absent. */
  readonly consistency?: Consistency;
}
