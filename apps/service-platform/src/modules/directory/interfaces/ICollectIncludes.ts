import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IIncludeVisibility } from "./IIncludeVisibility.ts";

/**
 * Input of the functions that collect the includes of a list or resource
 * in its transaction.
 */
export interface ICollectIncludes<TResource> {
  /** The open transaction of the tenant. */
  readonly transaction: ITenantTransaction;
  /** The users or service accounts. */
  readonly resources: readonly TResource[];
  /** What is requested and what the caller may see. */
  readonly visibility: IIncludeVisibility;
}
