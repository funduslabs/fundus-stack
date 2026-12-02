import { createEvent, createId, type FundusEvent } from "@funduslabs/core";
import type { TransactionSql } from "postgres";
import type { SampleOutboxEvent } from "./interfaces/SampleOutboxEvent.ts";

/**
 * Writes a `FundusEvent` to the sample product's outbox in the transaction
 * of the change, as `defineOutbox` of `@funduslabs/events-server` does
 * (ADR G-0011 §8.2), and returns it.
 */
export async function enqueueSampleEvent(
  transaction: TransactionSql,
  input: SampleOutboxEvent,
): Promise<FundusEvent<string, Readonly<Record<string, unknown>>>> {
  const event = createEvent({ ...input, source: "fundus-notes" });
  await transaction`
    insert into notes.notes_outbox (tenant_id, id, payload)
    values (${input.tenantId}, ${createId("obx")}, ${transaction.json({ kind: "event", event } as never)})`;
  return event;
}
