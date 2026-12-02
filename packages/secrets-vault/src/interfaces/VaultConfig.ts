import type { VaultAuthConfig } from "./VaultAuthConfig.ts";
import type { VaultMountConfig } from "./VaultMountConfig.ts";

/**
 * One Vault the provider reads from, as parsed by `vaultConfigSchema`.
 */
export interface VaultConfig {
  /** Base URL of Vault, e.g. `https://vault.example.com:8200`; plain HTTP only to loopback. */
  readonly address: string;
  /** The Vault Enterprise namespace, sent as `X-Vault-Namespace`. */
  readonly namespace?: string | undefined;
  /** How to log in. */
  readonly auth: VaultAuthConfig;
  /** The tenants that may resolve references through this Vault, or `*` for every tenant. */
  readonly tenants: "*" | readonly string[];
  /** The mounts that may be read, by name. */
  readonly mounts: Readonly<Record<string, VaultMountConfig>>;
  /** How long a KV value is kept in memory, in milliseconds; 0 turns the cache off. */
  readonly cacheTtl: number;
  /** How long one request to Vault may take, in milliseconds. */
  readonly timeout: number;
  /** Most live leases the provider tracks; issuing more fails until leases are revoked or end. */
  readonly maxLeases: number;
}
