import { sql } from "drizzle-orm";
import { withOutboxDispatcherTransaction } from "../../database/withOutboxDispatcherTransaction.ts";
import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";
import type { ClaimedOutboxMessage } from "../interfaces/ClaimedOutboxMessage.ts";
import type { TenantOutboxInput } from "../interfaces/TenantOutboxInput.ts";

/**
 * Claims the due relationship writes and deletes of one tenant that no
 * replica holds, oldest first, like `claimOutboxMessages` does for a batch.
 */
export async function claimTenantRelationshipMessages(
  context: ApplicationContext,
  input: TenantOutboxInput,
): Promise<ClaimedOutboxMessage[]> {
  const leaseMs = context.config.durations.outboxLease;
  return withOutboxDispatcherTransaction(context, async (database) => {
    const rows = await database.execute<ClaimedOutboxMessage>(sql`
      update platform.outbox_message
      set attempts = attempts + 1, locked_until = now() + ${leaseMs} * interval '1 millisecond'
      where (tenant_id, id) in (
        select tenant_id, id from platform.outbox_message
        where tenant_id = ${input.tenantId}
          and status = 'pending' and available_at <= now() and (locked_until is null or locked_until < now())
          and payload->>'kind' in ('relationshipWrite', 'relationshipDelete')
        order by created_at
        for update skip locked
      )
      returning tenant_id as "tenantId", id, payload, attempts`);
    return [...rows];
  });
}
