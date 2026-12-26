import type { IConsistency } from "./IConsistency.ts";
import type { ISubjectReference } from "./ISubjectReference.ts";

/**
 * Input of `lookupResources`: which resources of a type may the subject use
 * with the permission?
 */
export interface ILookupResourcesArgs {
  /** Object type of the resources, e.g. `team`. */
  readonly resourceType: string;
  /** The permission, e.g. `view`. */
  readonly permission: string;
  /** Who asks. */
  readonly subject: ISubjectReference;
  /**
   * The most results SpiceDB returns (`optionalLimit`), conditional ones
   * included; all when absent. Asking for one more than needed tells
   * whether more follow.
   */
  readonly limit?: number;
  /** Freshness of the answer; `minimizeLatency` when absent. */
  readonly consistency?: IConsistency;
}
