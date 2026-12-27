import type { IActor } from "@fundusstack/platform-sdk/core";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IAssignmentKind } from "../../../interfaces/IAssignmentKind.ts";
import type { IAssignmentSubject } from "../../../interfaces/IAssignmentSubject.ts";
import type { IAssignmentTarget } from "./IAssignmentTarget.ts";

/**
 * One checked assignment to store, with its SpiceDB relationship and event.
 */
export interface IStoreAssignmentArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** Roles or permissions. */
  readonly kind: IAssignmentKind;
  /** The role or permission. */
  readonly target: Pick<IAssignmentTarget, "id" | "shouldIncludeSubteams">;
  /** Who gets it. */
  readonly subject: IAssignmentSubject;
  /** Id of the tenant's built-in `owner` role. */
  readonly ownerRoleId: string;
  /** Who gives it, for the event. */
  readonly actor: IActor;
}
