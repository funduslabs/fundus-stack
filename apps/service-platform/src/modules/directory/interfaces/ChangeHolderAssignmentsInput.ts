import type { AssignmentKind, LinkageEntry } from "../../access/index.ts";
import type { AssignmentHolder } from "./AssignmentHolder.ts";

/**
 * Roles or permissions to give to or take from a user or team, as the
 * linkage document names them.
 */
export interface ChangeHolderAssignmentsInput {
  /** The user or team of the path. */
  readonly holder: AssignmentHolder;
  /** Roles or permissions. */
  readonly kind: AssignmentKind;
  /** `give` adds them, `take` removes them. */
  readonly operation: "give" | "take";
  /** The entries of the validated linkage document. */
  readonly entries: readonly LinkageEntry[];
}
