import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { IAssignmentKind } from "../../../interfaces/IAssignmentKind.ts";
import type { ILinkageEntry } from "../../../interfaces/ILinkageEntry.ts";
import type { IAssignmentHolder } from "./IAssignmentHolder.ts";

/**
 * Roles or permissions to give to or take from a user, team or service account, as the
 * linkage document names them.
 */
export interface IChangeHolderAssignmentsArgs {
  /** The user, team or service account of the path. */
  readonly holder: IAssignmentHolder;
  /** Roles or permissions. */
  readonly kind: IAssignmentKind;
  /** `give` adds them, `take` removes them. */
  readonly operation: "give" | "take";
  /** The entries of the validated linkage document. */
  readonly entries: readonly ILinkageEntry[];
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
