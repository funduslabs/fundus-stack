import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/index.ts";
import type { EventIdInput } from "../interfaces/EventIdInput.ts";
import type { ReceivedEvent } from "../interfaces/ReceivedEvent.ts";
import { eventsReceivedEvent } from "../tables/eventsReceivedEvent.ts";

/**
 * Finds a delivered event of the transaction's tenant by its id.
 */
export async function findReceivedEvent(
  transaction: TenantTransaction,
  input: EventIdInput,
): Promise<ReceivedEvent | undefined> {
  const [event] = await transaction.database
    .select()
    .from(eventsReceivedEvent)
    .where(
      and(eq(eventsReceivedEvent.tenantId, transaction.tenantId), eq(eventsReceivedEvent.id, input.eventId)),
    )
    .limit(1);
  return event;
}
