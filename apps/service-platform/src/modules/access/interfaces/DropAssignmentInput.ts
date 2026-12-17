import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Assignment } from "../../../interfaces/Assignment.ts";

/**
 * A removed assignment whose relationship and event follow.
 */
export interface DropAssignmentInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** The assignment that was deleted. */
  readonly assignment: Assignment;
  /** Id of the tenant's built-in `owner` role. */
  readonly ownerRoleId: string;
  /** Who took it, for the event. */
  readonly actor: Actor;
}
