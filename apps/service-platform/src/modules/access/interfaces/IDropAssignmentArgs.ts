import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAssignment } from "../../../interfaces/IAssignment.ts";

/**
 * A removed assignment whose relationship and event follow.
 */
export interface IDropAssignmentArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The assignment that was deleted. */
  readonly assignment: IAssignment;
  /** Id of the tenant's built-in `owner` role. */
  readonly ownerRoleId: string;
  /** Who took it, for the event. */
  readonly actor: IActor;
}
