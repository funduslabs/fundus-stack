import type { KeyVaultSecret } from "./KeyVaultSecret.ts";

/**
 * Short-lived in-memory cache of Key Vault secrets.
 */
export interface SecretCache {
  /** The cached secret, or `undefined` when there is none or it expired. */
  get(key: string): KeyVaultSecret | undefined;
  /** Caches a secret for the configured time, never past its own expiry. */
  set(key: string, secret: KeyVaultSecret): void;
}
