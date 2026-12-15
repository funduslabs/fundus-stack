import type { PollingWorker } from "@fundusstack/events-server";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import { outboxDispatcherOf } from "./outboxDispatcherOf.ts";

/**
 * Starts this replica's outbox dispatcher: claims and works off batches
 * until none is due, deletes processed messages after
 * `durations.outboxRetention`, then waits `durations.outboxPoll`. Every
 * replica runs one; claiming keeps them from working on the same message.
 */
export function startOutboxDispatcher(context: ApplicationContext): PollingWorker {
  return outboxDispatcherOf(context).start();
}
