import { deleteRelationships } from "../clients/spicedb/deleteRelationships.ts";
import { writeRelationships } from "../clients/spicedb/writeRelationships.ts";
import type { ApplicationContext } from "../interfaces/ApplicationContext.ts";
import type { ClaimedOutboxMessage } from "./interfaces/ClaimedOutboxMessage.ts";

/**
 * Works off one claimed message by its kind: relationship changes go to
 * SpiceDB, events to every event consumer, tasks to the consumer of their
 * name. A task without a consumer fails, so it is not lost.
 */
export async function processOutboxMessage(
  context: ApplicationContext,
  message: ClaimedOutboxMessage,
): Promise<void> {
  const { payload } = message;
  if (payload.kind === "relationshipWrite") {
    await writeRelationships(context, { updates: payload.updates });
  } else if (payload.kind === "relationshipDelete") {
    await deleteRelationships(context, { filter: payload.filter });
  } else if (payload.kind === "event") {
    for (const consume of context.outboxConsumers.events) await consume(context, payload.event);
  } else {
    const consume = context.outboxConsumers.tasks[payload.task];
    if (consume === undefined) throw new Error(`No consumer for the outbox task ${payload.task}.`);
    await consume(context, { tenantId: message.tenantId, input: payload.input, attempts: message.attempts });
  }
}
