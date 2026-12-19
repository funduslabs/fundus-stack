import type { ITenantTransaction } from "./ITenantTransaction.ts";
import type { IServiceAccountId } from "./IServiceAccountId.ts";

/**
 * A service account to load inside an open transaction of its tenant.
 */
export interface ILoadManageableServiceAccountArgs extends IServiceAccountId {
  /** The open transaction. */
  readonly transaction: ITenantTransaction;
}
