import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { IncludeVisibility } from "./IncludeVisibility.ts";

/**
 * Input of the functions that collect the includes of a list or resource
 * in its transaction.
 */
export interface CollectIncludesInput<TResource> {
  /** The open transaction of the tenant. */
  readonly transaction: TenantTransaction;
  /** The users or service accounts. */
  readonly resources: readonly TResource[];
  /** What is requested and what the caller may see. */
  readonly visibility: IncludeVisibility;
}
