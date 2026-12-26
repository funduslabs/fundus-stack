import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IPollingWorker } from "@fundusstack/server-sdk/events";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import { outboxDispatcherOf } from "./outboxDispatcherOf.ts";
import type { IOutboxConsumers } from "../interfaces/IOutboxConsumers.ts";

/**
 * Starts this replica's outbox dispatcher: claims and works off batches
 * until none is due, deletes processed messages after
 * `durations.outboxRetention`, then waits `durations.outboxPoll`. Every
 * replica runs one; claiming keeps them from working on the same message.
 * The modules' `consumers` handle the events.
 *
 * @param context - The work context with the database, SpiceDB and the logger.
 * @param consumers - The event consumers of the modules, by event type.
 * @returns The running worker, or the error of creating the dispatcher.
 */
export function startOutboxDispatcher(
  context: IWorkContext,
  consumers: IOutboxConsumers,
): IResult<IPollingWorker, IRequestError> {
  const dispatcher = outboxDispatcherOf(context, consumers);
  return dispatcher.isOk ? ok(dispatcher.value.start()) : dispatcher;
}
