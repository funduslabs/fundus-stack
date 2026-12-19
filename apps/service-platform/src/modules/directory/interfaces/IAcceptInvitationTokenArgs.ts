import type { IAccessOperations } from "../../../interfaces/IAccessOperations.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";

/**
 * The acceptance of an invitation inside the caller's tenant transaction.
 */
export interface IAcceptInvitationTokenArgs {
  /** The open transaction of the invitation's tenant. */
  readonly transaction: ITenantTransaction;
  /** The token from the invitation link. */
  readonly token: string;
  /** Name the new user chose. */
  readonly displayName: string;
  /** The writes of access that the change runs in its transaction, passed in by the route. */
  readonly access: IAccessOperations;
}
