import type { IPlatformTransaction } from "../../../interfaces/IPlatformTransaction.ts";

/**
 * A transaction of a registry refresh, which holds the registry's advisory
 * lock (`registry_product` has no row-level security).
 */
export interface IRegistryTransaction {
  /** The open transaction. */
  readonly database: IPlatformTransaction;
}
