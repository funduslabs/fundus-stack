import { type PollingWorker, startPollingWorker } from "@fundusstack/events-server";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { dispatchOutboxBatch } from "./dispatchOutboxBatch.ts";

/**
 * Starts this replica's outbox dispatcher: claims and works off batches
 * until none is due, then waits `durations.outboxPoll`. Every replica runs
 * one; claiming keeps them from working on the same message.
 */
export function startOutboxDispatcher(context: ApplicationContext): PollingWorker {
  return startPollingWorker({
    runRound: async () => ((await dispatchOutboxBatch(context)) === 0 ? "idle" : "more"),
    intervalMs: context.config.durations.outboxPoll,
    logger: context.logger,
    failureMessage: "outbox dispatch failed",
  });
}
