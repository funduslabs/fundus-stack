import { err, type IEventEnvelope, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { outboxTransactionOf } from "../services/outboxTransactionOf.ts";
import { internalError } from "../services/internalError.ts";

/**
 * Puts an event that did not start here (a product's event from `POST
 * /events`) into the outbox as it is, so the outbox consumers forward it
 * like the platform's own events. The message gets its own id; the
 * event keeps the product's.
 *
 * @param transaction - The tenant transaction whose outbox takes the event.
 * @param event - The product's event envelope, queued unchanged.
 * @returns Nothing once queued, or `internal_error` when the outbox refuses it.
 */
export async function enqueueEvent(
  transaction: ITenantTransaction,
  event: IEventEnvelope,
): Promise<IResult<void, IRequestError>> {
  const queued = await transaction.outbox.enqueueEvent(outboxTransactionOf(transaction), event);
  if (!queued.isOk) return err(internalError(queued.error.detail));
  return ok(undefined);
}
