import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IFindReceivedEventArgs } from "../interfaces/IFindReceivedEventArgs.ts";
import type { IReceivedEvent } from "../interfaces/IReceivedEvent.ts";
import { eventsReceivedEvent } from "../tables/eventsReceivedEvent.ts";

/**
 * Finds a delivered event of the transaction's tenant by its producer and
 * `Idempotency-Key`.
 */
export async function findReceivedEvent(
  transaction: ITenantTransaction,
  input: IFindReceivedEventArgs,
): Promise<IReceivedEvent | undefined> {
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
