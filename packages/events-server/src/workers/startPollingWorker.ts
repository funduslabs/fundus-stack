import { setTimeout as sleep } from "node:timers/promises";
import { attempt } from "@fundusstack/core";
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
    const outcome = await attempt(input.runRound);
    if (!outcome.isOk)
      input.logger.warn("background round failed", { worker: input.name, error: outcome.error });
    if (outcome.isOk && outcome.value === "more") continue;
    await input.whenIdle?.();
    // The sleep rejects when the worker stops, which ends the loop.
    await attempt(() => sleep(input.intervalMs, undefined, { signal }));
  }
}
