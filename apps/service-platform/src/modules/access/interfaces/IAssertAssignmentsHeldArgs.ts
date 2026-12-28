import type { IAssignment } from "../../../interfaces/IAssignment.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * Assignments that somebody is about to get.
 */
export interface IAssertAssignmentsHeldArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The roles and permissions given. */
  readonly assignments: readonly IAssignment[];
}
