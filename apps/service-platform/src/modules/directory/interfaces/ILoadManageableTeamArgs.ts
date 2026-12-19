import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { ITeamId } from "./ITeamId.ts";

/**
 * A team to load inside an open transaction of its tenant.
 */
export interface ILoadManageableTeamArgs extends ITeamId {
  /** The open transaction. */
  readonly transaction: ITenantTransaction;
}
