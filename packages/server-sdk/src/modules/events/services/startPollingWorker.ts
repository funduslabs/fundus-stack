import { setTimeout as sleep } from "node:timers/promises";
import { attempt } from "@fundusstack/platform-sdk/core";
import { runInSpan } from "../../http/services/runInSpan.ts";
import type { IPollingWorker } from "../interfaces/IPollingWorker.ts";
import type { IStartPollingWorkerArgs } from "../interfaces/IStartPollingWorkerArgs.ts";

/**
 * Starts a background loop: runs rounds until one is idle, then runs
 * `whenIdle` and waits `intervalMs`. Every round and every `whenIdle` runs
 * in a span of its own, the root of a new trace (policy § 10.7 (4)). A failed round is logged and counts as
 * idle. Every replica runs its own loop; the rounds claim their work, so
 * replicas do not work on the same item.
 *
 * @param input - The round to run, the idle work, the polling interval and the logger and tracer to report with.
 * @returns The worker, whose `stop` ends the loop and waits for the running round.
 */
export function startPollingWorker(input: IStartPollingWorkerArgs): IPollingWorker {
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
async function runLoop(input: IStartPollingWorkerArgs, signal: AbortSignal): Promise<void> {
  while (!signal.aborted) {
    const outcome = await attempt(() =>
      runInSpan(input.telemetry, { name: `${input.name} round` }, input.runRound),
    );
    if (!outcome.isOk)
      input.logger.warn("background round failed", { worker: input.name, error: outcome.error });
    if (outcome.isOk && outcome.value === "more") continue;
    const { whenIdle } = input;
    if (whenIdle !== undefined) await runInSpan(input.telemetry, { name: `${input.name} idle` }, whenIdle);
    // The sleep rejects when the worker stops, which ends the loop.
    await attempt(() => sleep(input.intervalMs, undefined, { signal }));
  }
}
