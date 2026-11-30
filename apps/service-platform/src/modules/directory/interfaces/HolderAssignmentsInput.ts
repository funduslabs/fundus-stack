import type { AssignmentKind } from "../../access/index.ts";
import type { AssignmentHolder } from "./AssignmentHolder.ts";

/**
 * The direct roles or permissions of a user or team.
 */
export interface HolderAssignmentsInput {
  /** The user or team of the path. */
  readonly holder: AssignmentHolder;
  /** Roles or permissions. */
  readonly kind: AssignmentKind;
}
