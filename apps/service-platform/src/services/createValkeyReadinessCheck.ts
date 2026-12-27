import type { IReadinessCheck } from "@fundusstack/server-sdk/http";
import type { IRealtimeHub } from "../interfaces/IRealtimeHub.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { useRealtimeHub } from "../clients/useRealtimeHub.ts";

/**
 * Readiness of Valkey: it answers a `PING` within the readiness timeout.
 *
 * @returns The readiness check `valkey:connection`.
 */
export function createValkeyReadinessCheck(): IReadinessCheck {
  return {
    name: "valkey:connection",
    check: () => withTimeout(useRealtimeHub(), usePlatformConfig().durations.readinessTimeout),
  };
}

/** Pings Valkey and fails when it takes longer than the timeout. */
async function withTimeout(realtime: IRealtimeHub, timeoutMs: number): Promise<void> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<never>((_resolve, reject) => {
    timer = setTimeout(() => reject(new Error("Valkey did not answer in time.")), timeoutMs);
  });
  try {
    await Promise.race([realtime.ping(), timeout]);
  } finally {
    clearTimeout(timer);
  }
}
