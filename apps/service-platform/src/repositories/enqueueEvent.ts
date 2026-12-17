import type { EventEnvelope } from "@fundusstack/core";
import type { TenantTransaction } from "../interfaces/TenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";
import { platformOutbox } from "../constants/platformOutbox.ts";

/**
 * Puts an event that did not start here (a product's event from `POST
 * /events`) into the outbox as it is, so the outbox consumers forward it
 * like the platform's own events. The message gets its own id; the
 * event keeps the product's.
 */
export async function enqueueEvent(transaction: TenantTransaction, event: EventEnvelope): Promise<void> {
  const queued = await platformOutbox.enqueueEvent(outboxTransactionOf(transaction), event);
  // A bridge until service-platform handles results (FUN-268): the event of another tenant throws, as before.
  if (!queued.isOk) throw new Error(queued.error.detail);
}
