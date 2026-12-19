import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewReceivedEvent } from "../interfaces/INewReceivedEvent.ts";
import type { IReceivedEvent } from "../interfaces/IReceivedEvent.ts";
import { eventsReceivedEvent } from "../tables/eventsReceivedEvent.ts";

/**
 * Records a delivered event in the transaction's tenant; `undefined` when
 * its producer delivered an event with this `Idempotency-Key` before.
 *
 * @param transaction - The transaction of the tenant the event belongs to.
 * @param input - The event as delivered, with its producer, key and content hash.
 * @returns The stored event, or `undefined` for a key that was used before.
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
