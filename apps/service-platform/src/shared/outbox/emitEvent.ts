import { createEvent, type FundusEvent } from "@fundusstack/core";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import { eventSource } from "./eventSource.ts";
import type { EmitEventInput } from "./interfaces/EmitEventInput.ts";
import { platformAudienceOf } from "./platformAudienceOf.ts";
import { insertOutboxMessage } from "./repositories/insertOutboxMessage.ts";

/**
 * Emits the `FundusEvent` of a state change into the outbox, in the same
 * transaction as the change (ADR G-0011 §8.2), with the transaction's
 * tenant, `source: fundus-platform` and the audience of its realtime
 * delivery (`platformAudienceOf`). Returns the event.
 */
export async function emitEvent<TType extends string, TData>(
  transaction: TenantTransaction,
  input: EmitEventInput<TType, TData>,
): Promise<FundusEvent<TType, TData>> {
  const created = createEvent({ ...input, source: eventSource, tenantId: transaction.tenantId });
  const audience = platformAudienceOf(created);
  const event = audience === undefined ? created : { ...created, audience };
  await insertOutboxMessage(transaction, { id: event.id, payload: { kind: "event", event } });
  return event;
}
