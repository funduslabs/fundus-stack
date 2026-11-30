import type { Consistency } from "./Consistency.ts";
import type { SubjectReference } from "./SubjectReference.ts";

/**
 * Input of `lookupResources`: which resources of a type may the subject use
 * with the permission?
 */
export interface LookupResourcesInput {
  /** Object type of the resources, e.g. `team`. */
  readonly resourceType: string;
  /** The permission, e.g. `view`. */
  readonly permission: string;
  /** Who asks. */
  readonly subject: SubjectReference;
  /** Freshness of the answer; `minimizeLatency` when absent. */
  readonly consistency?: Consistency;
}
