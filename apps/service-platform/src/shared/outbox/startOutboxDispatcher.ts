import { setTimeout as sleep } from "node:timers/promises";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { dispatchOutboxBatch } from "./dispatchOutboxBatch.ts";
import type { OutboxDispatcher } from "./interfaces/OutboxDispatcher.ts";

/**
 * Starts this replica's outbox dispatcher: claims and works off batches
 * until none is due, then waits `durations.outboxPoll`. Every replica runs
 * one; claiming keeps them from working on the same message.
 */
export function startOutboxDispatcher(context: ApplicationContext): OutboxDispatcher {
  const controller = new AbortController();
  const loop = runLoop(context, controller.signal);
  return {
    stop: async () => {
      controller.abort();
      await loop;
    },
  };
}

/** The loop of the dispatcher; ends when the signal aborts. */
async function runLoop(context: ApplicationContext, signal: AbortSignal): Promise<void> {
  while (!signal.aborted) {
    const claimed = await dispatchOutboxBatch(context).catch((error: unknown) => {
      context.logger.warn("outbox dispatch failed", {
        reason: error instanceof Error ? error.message : String(error),
      });
      return 0;
    });
    if (claimed === 0)
      await sleep(context.config.durations.outboxPoll, undefined, { signal }).catch(() => {});
  }
}
