import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIncludeVisibility } from "./IIncludeVisibility.ts";

/**
 * One service account whose requested relationships are read for a
 * document.
 */
export interface IServiceAccountLinkageOfArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The service account. */
  readonly serviceAccount: IServiceAccount;
  /** The teams the service account is a member of, if they were read. */
  readonly teamIds: readonly string[];
  /** What is requested and what the caller may see. */
  readonly visibility: IIncludeVisibility;
  /** Whether the caller is the service account. */
  readonly isItself: boolean;
}
