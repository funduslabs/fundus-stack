import { err, type EventEnvelope, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import type { TenantTransaction } from "../interfaces/TenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";
import { internalError } from "../services/internalError.ts";
import { platformOutbox } from "../constants/platformOutbox.ts";

/**
 * Puts an event that did not start here (a product's event from `POST
 * /events`) into the outbox as it is, so the outbox consumers forward it
 * like the platform's own events. The message gets its own id; the
 * event keeps the product's.
 */
export async function enqueueEvent(
  transaction: TenantTransaction,
  event: EventEnvelope,
): Promise<IResult<void, RequestError>> {
  const queued = await platformOutbox.enqueueEvent(outboxTransactionOf(transaction), event);
  if (!queued.isOk) return err(internalError(queued.error.detail));
  return ok(undefined);
}
