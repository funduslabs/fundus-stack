import { sql } from "drizzle-orm";
import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";
import { withOutboxDispatcherTransaction } from "../../database/withOutboxDispatcherTransaction.ts";
import type { ClaimedOutboxMessage } from "../interfaces/ClaimedOutboxMessage.ts";

/**
 * Claims the next pending messages for this replica: due, not held by
 * another replica (`FOR UPDATE SKIP LOCKED`, then a lease of
 * `durations.outboxLease`), returned oldest first (`UPDATE … RETURNING`
 * alone keeps no order), so a batch is worked off in commit order. A replica that dies leaves its
 * messages to the others once the lease ends.
 */
export async function claimOutboxMessages(context: ApplicationContext): Promise<ClaimedOutboxMessage[]> {
  const leaseMs = context.config.durations.outboxLease;
  return withOutboxDispatcherTransaction(context, async (database) => {
    const rows = await database.execute<ClaimedOutboxMessage>(sql`
      with claimed as (
        update platform.outbox_message
        set attempts = attempts + 1, locked_until = now() + ${leaseMs} * interval '1 millisecond'
        where (tenant_id, id) in (
          select tenant_id, id from platform.outbox_message
          where status = 'pending' and available_at <= now() and (locked_until is null or locked_until < now())
          order by created_at
          limit ${context.config.outbox.batchSize}
          for update skip locked
        )
        returning tenant_id, id, payload, attempts, created_at
      )
      select tenant_id as "tenantId", id, payload, attempts from claimed order by created_at, id`);
    return [...rows];
  });
}
