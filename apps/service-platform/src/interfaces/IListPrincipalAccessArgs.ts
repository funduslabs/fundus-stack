import type { IPrincipalTeams } from "./IPrincipalTeams.ts";
import type { ITenantTransaction } from "./ITenantTransaction.ts";

/**
 * Users and service accounts whose access is listed.
 */
export interface IListPrincipalAccessArgs {
  /** The open transaction of the request's tenant. */
  readonly transaction: ITenantTransaction;
  /** The users and service accounts with their teams. */
  readonly principals: readonly IPrincipalTeams[];
}
