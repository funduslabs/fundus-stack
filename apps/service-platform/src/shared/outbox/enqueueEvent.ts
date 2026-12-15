import type { EventEnvelope } from "@fundusstack/core";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import { outboxTransactionOf } from "./outboxTransactionOf.ts";
import { platformOutbox } from "./platformOutbox.ts";

/**
 * Puts an event that did not start here (a product's event from `POST
 * /events`) into the outbox as it is, so the outbox consumers forward it
 * like the platform's own events. The message gets its own id; the
 * event keeps the product's.
 */
export function enqueueEvent(transaction: TenantTransaction, event: EventEnvelope): Promise<void> {
  return platformOutbox.enqueueEvent(outboxTransactionOf(transaction), event);
}
