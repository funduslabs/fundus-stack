import type { IConsistency } from "./IConsistency.ts";
import type { IObjectReference } from "./IObjectReference.ts";

/**
 * Input of `lookupSubjects`: which subjects of a type have the permission
 * (or relation) on a resource?
 */
export interface ILookupSubjectsArgs {
  /** The resource, e.g. `tenant:ten_123`. */
  readonly resource: IObjectReference;
  /** A permission or relation of the resource, e.g. `owner`. */
  readonly permission: string;
  /** Object type of the subjects, e.g. `user`. */
  readonly subjectType: string;
  /** Freshness of the answer; `minimizeLatency` when absent. */
  readonly consistency?: IConsistency;
}
