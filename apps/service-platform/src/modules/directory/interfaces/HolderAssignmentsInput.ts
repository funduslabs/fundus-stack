import type { AssignmentKind } from "../../access/index.ts";
import type { AssignmentHolder } from "./AssignmentHolder.ts";

/**
 * The direct roles or permissions of a user, team or service account.
 */
export interface HolderAssignmentsInput {
  /** The user, team or service account of the path. */
  readonly holder: AssignmentHolder;
  /** Roles or permissions. */
  readonly kind: AssignmentKind;
}
