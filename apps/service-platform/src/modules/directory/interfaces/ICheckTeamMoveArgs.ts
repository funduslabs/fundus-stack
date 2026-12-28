import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * Input of `checkTeamMove`.
 */
export interface ICheckTeamMoveArgs {
  /** The transaction of the change. */
  readonly transaction: ITenantTransaction;
  /** The team that moves. */
  readonly teamId: string;
  /** Its new parent; `null` for the top level. */
  readonly parentId: string | null;
  /** The writes of access that the change runs in its transaction. */
  readonly access: IAccessOperations;
}
