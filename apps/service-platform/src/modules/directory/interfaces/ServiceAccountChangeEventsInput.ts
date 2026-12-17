import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { ServiceAccountChanges } from "./ServiceAccountChanges.ts";

/**
 * A stored change of a service account whose events are emitted.
 */
export interface ServiceAccountChangeEventsInput {
  /** The transaction of the change. */
  readonly transaction: TenantTransaction;
  /** The account as stored after the change. */
  readonly serviceAccount: ServiceAccount;
  /** What changed. */
  readonly changes: ServiceAccountChanges;
}
