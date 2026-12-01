import type { AssignmentTarget } from "./AssignmentTarget.ts";
import type { ConferredPermissions } from "./ConferredPermissions.ts";

/**
 * The known roles or permissions of a linkage document and what they confer.
 */
export interface ResolvedTargets {
  /** The entries naming existing roles or catalogue permissions. */
  readonly targets: readonly AssignmentTarget[];
  /** Everything they confer, which the caller must hold. */
  readonly conferred: ConferredPermissions;
  /** Id of the tenant's built-in `owner` role. */
  readonly ownerRoleId: string;
}
