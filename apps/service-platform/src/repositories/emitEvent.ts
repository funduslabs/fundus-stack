import type { IEventEnvelope } from "@fundusstack/core";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import type { IEmitEventArgs } from "../interfaces/IEmitEventArgs.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";

/**
 * Emits the `IEventEnvelope` of a state change into the outbox, in the same
 * transaction as the change (ADR G-0011 §8.2), with the transaction's
 * tenant and the audience of its realtime
 * delivery (`platformAudienceOf`). Returns the event.
 */
export function emitEvent<TType extends `platform.${string}`, TData>(
  transaction: ITenantTransaction,
  input: IEmitEventArgs<TType, TData>,
): Promise<IEventEnvelope<TType, TData>> {
  return transaction.outbox.emitEvent(outboxTransactionOf(transaction), input);
}
