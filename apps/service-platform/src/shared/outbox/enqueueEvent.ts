import { createId, type FundusEvent } from "@fundusstack/core";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import { insertOutboxMessage } from "./repositories/insertOutboxMessage.ts";

/**
 * Puts an event that did not start here (a product's event from `POST
 * /events`) into the outbox as it is, so the outbox consumers forward it
 * like the platform's own events. The message gets its own id; the
 * event keeps the product's.
 */
export async function enqueueEvent(transaction: TenantTransaction, event: FundusEvent): Promise<void> {
  await insertOutboxMessage(transaction, { id: createId("obx"), payload: { kind: "event", event } });
}
