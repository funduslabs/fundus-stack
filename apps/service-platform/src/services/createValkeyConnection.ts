import { Valkey } from "iovalkey";
import type { IPlatformConfig } from "../interfaces/IPlatformConfig.ts";

/** How long connecting to Valkey may take. */
const CONNECT_TIMEOUT_MS = 5_000;

/**
 * Creates one Valkey connection to `platform.valkey.url`. It connects on
 * its first command and reconnects (and re-subscribes) by itself.
 */
export function createValkeyConnection(config: IPlatformConfig): Valkey {
  return new Valkey(config.valkey.url, {
    lazyConnect: true,
    connectTimeout: CONNECT_TIMEOUT_MS,
    maxRetriesPerRequest: 2,
  });
}
