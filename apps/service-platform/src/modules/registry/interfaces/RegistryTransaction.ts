import type { PlatformTransaction } from "../../../shared/database/interfaces/PlatformTransaction.ts";

/**
 * The transaction a registry refresh runs in, under the registry's
 * advisory lock (`registry_product` has no row-level security).
 */
export interface RegistryTransaction {
  /** The open transaction. */
  readonly database: PlatformTransaction;
}
