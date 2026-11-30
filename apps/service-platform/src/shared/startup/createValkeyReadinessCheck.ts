import type { RealtimeHub } from "../realtime/index.ts";
import type { ReadinessCheck } from "../interfaces/ReadinessCheck.ts";
import type { ValkeyReadinessInput } from "./interfaces/ValkeyReadinessInput.ts";

/**
 * Readiness of Valkey: it answers a `PING` within the readiness timeout.
 */
export function createValkeyReadinessCheck(input: ValkeyReadinessInput): ReadinessCheck {
  return {
    name: "valkey:connection",
    check: () => withTimeout(input.realtime, input.timeoutMs),
  };
}

/** Pings Valkey and fails when it takes longer than the timeout. */
async function withTimeout(realtime: RealtimeHub, timeoutMs: number): Promise<void> {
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
