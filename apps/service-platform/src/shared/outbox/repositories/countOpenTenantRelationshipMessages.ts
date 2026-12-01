import { sql } from "drizzle-orm";
import { withOutboxDispatcherTransaction } from "../../database/withOutboxDispatcherTransaction.ts";
import type { ApplicationContext } from "../../interfaces/ApplicationContext.ts";
import type { TenantOutboxInput } from "../interfaces/TenantOutboxInput.ts";

/**
 * How many relationship writes and deletes of one tenant are still
 * pending and due, whether a replica holds them or not.
 */
export async function countOpenTenantRelationshipMessages(
  context: ApplicationContext,
  input: TenantOutboxInput,
): Promise<number> {
  return withOutboxDispatcherTransaction(context, async (database) => {
    const rows = await database.execute<{ count: number }>(sql`
      select count(*)::int as count from platform.outbox_message
      where tenant_id = ${input.tenantId} and status = 'pending' and available_at <= now()
        and payload->>'kind' in ('relationshipWrite', 'relationshipDelete')`);
    return [...rows][0]?.count ?? 0;
  });
}
