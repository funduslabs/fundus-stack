import type { IPlatformTransaction } from "../../../interfaces/IPlatformTransaction.ts";

/**
 * The transaction a registry refresh runs in, under the registry's
 * advisory lock (`registry_product` has no row-level security).
 */
export interface IRegistryTransaction {
  /** The open transaction. */
  readonly database: IPlatformTransaction;
}
