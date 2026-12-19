import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIncludeVisibility } from "./IIncludeVisibility.ts";

/**
 * One user whose requested relationships are read for a document.
 */
export interface IUserLinkageOfArgs {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The user. */
  readonly userId: string;
  /** The teams the user is a member of, if they were read. */
  readonly teamIds: readonly string[];
  /** What is requested and what the caller may see. */
  readonly visibility: IIncludeVisibility;
  /** Whether the caller is the user. */
  readonly isItself: boolean;
}
