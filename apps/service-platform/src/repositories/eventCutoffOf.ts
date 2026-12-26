import type { IEventEnvelope } from "@fundusstack/platform-sdk/core";
import { and, eq, type SQL, sql } from "drizzle-orm";
import { outboxMessage } from "../tables/outboxMessage.ts";

/**
 * The moment an event happened on the database's clock: the `created_at` of
 * its outbox message, which is `now()` of the transaction that changed the
 * state. Compared with the `created_at` of sessions, credentials, tokens,
 * grants and delegations (also `now()`), it tells what existed before the
 * event on one clock, whichever replica wrote either row. `occurredAt` of
 * the event comes from the clock of the replica that emitted it and must not
 * be compared with them. Without the message, which the consumer is working
 * off, it is the current time, so that nothing that existed is kept.
 *
 * @param event - The event a consumer handles.
 * @returns An SQL expression of the moment.
 */
export function eventCutoffOf(event: IEventEnvelope): SQL {
  const createdAt = sql`(select ${outboxMessage.createdAt} from ${outboxMessage} where ${and(
    eq(outboxMessage.tenantId, event.tenantId),
    sql`${outboxMessage.payload}->'event'->>'id' = ${event.id}`,
  )} limit 1)`;
  return sql`coalesce(${createdAt}, now())`;
}
