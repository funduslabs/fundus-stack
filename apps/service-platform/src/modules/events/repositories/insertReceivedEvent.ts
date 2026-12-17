import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewReceivedEvent } from "../interfaces/NewReceivedEvent.ts";
import type { ReceivedEvent } from "../interfaces/ReceivedEvent.ts";
import { eventsReceivedEvent } from "../tables/eventsReceivedEvent.ts";

/**
 * Records a delivered event in the transaction's tenant; `undefined` when
 * its producer delivered an event with this `Idempotency-Key` before.
 */
export async function insertReceivedEvent(
  transaction: TenantTransaction,
  input: NewReceivedEvent,
): Promise<ReceivedEvent | undefined> {
  const [event] = await transaction.database
    .insert(eventsReceivedEvent)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return event;
}
