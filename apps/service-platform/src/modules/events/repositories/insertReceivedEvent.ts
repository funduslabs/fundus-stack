import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewReceivedEvent } from "../interfaces/INewReceivedEvent.ts";
import type { IReceivedEvent } from "../interfaces/IReceivedEvent.ts";
import { eventsReceivedEvent } from "../tables/eventsReceivedEvent.ts";

/**
 * Records a delivered event in the transaction's tenant; `undefined` when
 * its producer delivered an event with this `Idempotency-Key` before.
 */
export async function insertReceivedEvent(
  transaction: ITenantTransaction,
  input: INewReceivedEvent,
): Promise<IReceivedEvent | undefined> {
  const [event] = await transaction.database
    .insert(eventsReceivedEvent)
    .values({ ...input, tenantId: transaction.tenantId })
    .onConflictDoNothing()
    .returning();
  return event;
}
