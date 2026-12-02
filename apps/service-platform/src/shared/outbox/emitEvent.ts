import type { FundusEvent } from "@funduslabs/core";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import type { EmitEventInput } from "./interfaces/EmitEventInput.ts";
import { outboxTransactionOf } from "./outboxTransactionOf.ts";
import { platformOutbox } from "./platformOutbox.ts";

/**
 * Emits the `FundusEvent` of a state change into the outbox, in the same
 * transaction as the change (ADR G-0011 §8.2), with the transaction's
 * tenant, `source: fundus-platform` and the audience of its realtime
 * delivery (`platformAudienceOf`). Returns the event.
 */
export function emitEvent<TType extends string, TData>(
  transaction: TenantTransaction,
  input: EmitEventInput<TType, TData>,
): Promise<FundusEvent<TType, TData>> {
  return platformOutbox.emitEvent(outboxTransactionOf(transaction), input);
}
