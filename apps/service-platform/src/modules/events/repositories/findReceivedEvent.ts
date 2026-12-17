import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { EventKeyInput } from "../interfaces/EventKeyInput.ts";
import type { ReceivedEvent } from "../interfaces/ReceivedEvent.ts";
import { eventsReceivedEvent } from "../tables/eventsReceivedEvent.ts";

/**
 * Finds a delivered event of the transaction's tenant by its producer and
 * `Idempotency-Key`.
 */
export async function findReceivedEvent(
  transaction: TenantTransaction,
  input: EventKeyInput,
): Promise<ReceivedEvent | undefined> {
  const [event] = await transaction.database
    .select()
    .from(eventsReceivedEvent)
    .where(
      and(
        eq(eventsReceivedEvent.tenantId, transaction.tenantId),
        eq(eventsReceivedEvent.producer, input.producer),
        eq(eventsReceivedEvent.idempotencyKey, input.idempotencyKey),
      ),
    )
    .limit(1);
  return event;
}
