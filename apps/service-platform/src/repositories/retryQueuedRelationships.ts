import { and, eq, gt, inArray, isNull, sql } from "drizzle-orm";
import { outboxMessage } from "../tables/outboxMessage.ts";
import { withOutboxDispatcherTransaction } from "./withOutboxDispatcherTransaction.ts";

/**
 * Makes the relationship changes of every tenant that wait in backoff due
 * at once, after the SpiceDB schema was written: what refused them, a
 * relation the earlier schema lacked, is gone. Their attempts stay counted,
 * so a change that fails for another reason still ends as `dead`.
 */
export async function retryQueuedRelationships(): Promise<void> {
  await withOutboxDispatcherTransaction((database) =>
    database
      .update(outboxMessage)
      .set({ availableAt: sql`now()` })
      .where(
        and(
          eq(outboxMessage.status, "pending"),
          gt(outboxMessage.availableAt, sql`now()`),
          isNull(outboxMessage.lockedUntil),
          inArray(sql`${outboxMessage.payload}->>'kind'`, ["relationshipWrite", "relationshipDelete"]),
        ),
      ),
  );
}
