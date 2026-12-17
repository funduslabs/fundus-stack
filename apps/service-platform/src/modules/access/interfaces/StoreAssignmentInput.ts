import type { Actor } from "@fundusstack/core";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { AssignmentKind } from "../../../interfaces/AssignmentKind.ts";
import type { AssignmentSubject } from "../../../interfaces/AssignmentSubject.ts";
import type { AssignmentTarget } from "./AssignmentTarget.ts";

/**
 * One checked assignment to store, with its SpiceDB relationship and event.
 */
export interface StoreAssignmentInput {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** Roles or permissions. */
  readonly kind: AssignmentKind;
  /** The role or permission. */
  readonly target: Pick<AssignmentTarget, "id" | "includeSubteams">;
  /** Who gets it. */
  readonly subject: AssignmentSubject;
  /** Id of the tenant's built-in `owner` role. */
  readonly ownerRoleId: string;
  /** Who gives it, for the event. */
  readonly actor: Actor;
}
