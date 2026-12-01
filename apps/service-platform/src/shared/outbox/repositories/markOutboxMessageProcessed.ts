import { and, eq } from "drizzle-orm";
import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";
import { withOutboxDispatcherTransaction } from "../../database/withOutboxDispatcherTransaction.ts";
import type { ClaimedOutboxMessage } from "../interfaces/ClaimedOutboxMessage.ts";
import { outboxMessage } from "../tables/outboxMessage.ts";

/**
 * Records that a claimed message was worked off.
 */
export async function markOutboxMessageProcessed(
  context: ApplicationContext,
  message: ClaimedOutboxMessage,
): Promise<void> {
  await withOutboxDispatcherTransaction(context, (database) =>
    database
      .update(outboxMessage)
      .set({ status: "processed", processedAt: new Date(), lockedUntil: null, lastError: null })
      .where(and(eq(outboxMessage.tenantId, message.tenantId), eq(outboxMessage.id, message.id))),
  );
}
