import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import type { Valkey } from "iovalkey";
import { createValkeyConnection } from "../services/createValkeyConnection.ts";
import { useLogger } from "./useLogger.ts";
import { usePlatformConfig } from "./usePlatformConfig.ts";

/**
 * The Valkey connection for state every replica shares: rate limits,
 * `Idempotency-Key` records and refused exchanges. It connects on its first
 * command; connection failures are logged.
 */
export const useValkey: IMemoized<Valkey> = memoize(() => {
  const valkey = createValkeyConnection(usePlatformConfig());
  valkey.on("error", (error: Error) => {
    useLogger().warn("valkey connection failed", { error });
  });
  return valkey;
});
