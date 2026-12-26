import { createUuidV7, type IEventEnvelope } from "@fundusstack/platform-sdk/core";
import type { TransactionSql } from "postgres";
import type { SampleOutboxEvent } from "./interfaces/SampleOutboxEvent.ts";

/**
 * Writes a `IEventEnvelope` to the sample product's outbox in the transaction
 * of the change, as `defineOutbox` of `@fundusstack/server-sdk/events` does, and returns it.
 */
export async function enqueueSampleEvent(
  transaction: TransactionSql,
  input: SampleOutboxEvent,
): Promise<IEventEnvelope<string, Readonly<Record<string, unknown>>>> {
  const event = { ...input, id: createUuidV7(), occurredAt: new Date().toISOString() };
  await transaction`
    insert into notes.notes_outbox (tenant_id, id, payload)
    values (${input.tenantId}, ${createUuidV7()}, ${transaction.json({ kind: "event", event })})`;
  return event;
}
