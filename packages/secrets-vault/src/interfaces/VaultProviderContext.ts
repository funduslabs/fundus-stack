import type { KvCache } from "./KvCache.ts";
import type { LeaseBook } from "./LeaseBook.ts";
import type { VaultClient } from "./VaultClient.ts";
import type { VaultConfig } from "./VaultConfig.ts";

/** What the operations of `createVaultSecretProvider` share. */
export interface VaultProviderContext {
  /** The configuration of the Vault this provider talks to. */
  readonly config: VaultConfig;
  /** Calls Vault with the provider's token. */
  readonly client: VaultClient;
  /** KV v2 secrets read within `cacheTtl`. */
  readonly cache: KvCache;
  /** The live leases this provider issued. */
  readonly leases: LeaseBook;
}
