import type { KvSecret } from "./KvSecret.ts";

/**
 * Short-lived in-memory cache of KV v2 secrets.
 */
export interface KvCache {
  /** The cached secret, or `undefined` when there is none or it expired. */
  get(key: string): KvSecret | undefined;
  /** Caches a secret for the configured time. */
  set(key: string, secret: KvSecret): void;
}
