import type { EventEnvelope } from "@fundusstack/core";
import type { TenantTransaction } from "../interfaces/TenantTransaction.ts";
import type { EmitEventInput } from "../interfaces/EmitEventInput.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";
import { platformOutbox } from "../constants/platformOutbox.ts";

/**
 * Emits the `EventEnvelope` of a state change into the outbox, in the same
 * transaction as the change (ADR G-0011 §8.2), with the transaction's
 * tenant and the audience of its realtime
 * delivery (`platformAudienceOf`). Returns the event.
 */
export function emitEvent<TType extends `platform.${string}`, TData>(
  transaction: TenantTransaction,
  input: EmitEventInput<TType, TData>,
): Promise<EventEnvelope<TType, TData>> {
  return platformOutbox.emitEvent(outboxTransactionOf(transaction), input);
}
