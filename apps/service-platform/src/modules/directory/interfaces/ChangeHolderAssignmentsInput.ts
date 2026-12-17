import type { AccessOperations } from "../../../interfaces/AccessOperations.ts";
import type { AssignmentKind } from "../../../interfaces/AssignmentKind.ts";
import type { LinkageEntry } from "../../../interfaces/LinkageEntry.ts";
import type { AssignmentHolder } from "./AssignmentHolder.ts";

/**
 * Roles or permissions to give to or take from a user, team or service account, as the
 * linkage document names them.
 */
export interface ChangeHolderAssignmentsInput {
  /** The user, team or service account of the path. */
  readonly holder: AssignmentHolder;
  /** Roles or permissions. */
  readonly kind: AssignmentKind;
  /** `give` adds them, `take` removes them. */
  readonly operation: "give" | "take";
  /** The entries of the validated linkage document. */
  readonly entries: readonly LinkageEntry[];
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: AccessOperations;
}
