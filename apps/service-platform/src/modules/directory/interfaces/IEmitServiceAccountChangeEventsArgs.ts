import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IServiceAccountChanges } from "./IServiceAccountChanges.ts";

/**
 * A stored change of a service account whose events are emitted.
 */
export interface IEmitServiceAccountChangeEventsArgs {
  /** The transaction of the change. */
  readonly transaction: ITenantTransaction;
  /** The account as stored after the change. */
  readonly serviceAccount: IServiceAccount;
  /** What changed. */
  readonly changes: IServiceAccountChanges;
}
