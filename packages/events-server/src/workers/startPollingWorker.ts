import { setTimeout as sleep } from "node:timers/promises";
import type { PollingWorker } from "./interfaces/PollingWorker.ts";
import type { PollingWorkerInput } from "./interfaces/PollingWorkerInput.ts";

/**
 * Starts a background loop: runs rounds until one is idle, then runs
 * `whenIdle` and waits `intervalMs`. A failed round is logged and counts as
 * idle. Every replica runs its own loop; the rounds claim their work, so
 * replicas do not work on the same item.
 */
export function startPollingWorker(input: PollingWorkerInput): PollingWorker {
  const controller = new AbortController();
  const loop = runLoop(input, controller.signal);
  return {
    stop: async () => {
      controller.abort();
      await loop;
    },
  };
}

/** The loop; ends when the signal aborts. */
async function runLoop(input: PollingWorkerInput, signal: AbortSignal): Promise<void> {
  while (!signal.aborted) {
    const outcome = await input.runRound().catch((error: unknown) => {
      input.logger.warn(input.failureMessage, {
        reason: error instanceof Error ? error.message : String(error),
      });
      return "idle" as const;
    });
    if (outcome === "more") continue;
    await input.whenIdle?.();
    await sleep(input.intervalMs, undefined, { signal }).catch(() => {});
  }
}
