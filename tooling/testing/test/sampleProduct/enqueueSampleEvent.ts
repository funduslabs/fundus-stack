import { createUuidV7, type EventEnvelope } from "@funduslabs/core";
import type { TransactionSql } from "postgres";
import type { SampleOutboxEvent } from "./interfaces/SampleOutboxEvent.ts";

/**
 * Writes a `EventEnvelope` to the sample product's outbox in the transaction
 * of the change, as `defineOutbox` of `@funduslabs/events-server` does
 * (ADR G-0011 §8.2), and returns it.
 */
export async function enqueueSampleEvent(
  transaction: TransactionSql,
  input: SampleOutboxEvent,
): Promise<EventEnvelope<string, Readonly<Record<string, unknown>>>> {
  const event = { ...input, id: createUuidV7(), occurredAt: new Date().toISOString() };
  await transaction`
    insert into notes.notes_outbox (tenant_id, id, payload)
    values (${input.tenantId}, ${createUuidV7()}, ${transaction.json({ kind: "event", event } as never)})`;
  return event;
}
