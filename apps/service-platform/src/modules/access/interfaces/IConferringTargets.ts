import type { IAssignmentTarget } from "./IAssignmentTarget.ts";
import type { IConferredPermissions } from "./IConferredPermissions.ts";

/**
 * The known roles or permissions of a linkage document and what they confer.
 */
export interface IConferringTargets {
  /** The entries naming existing roles or catalogue permissions. */
  readonly targets: readonly IAssignmentTarget[];
  /** Everything they confer, which the caller must hold. */
  readonly conferred: IConferredPermissions;
}
