import { sql } from "drizzle-orm";
import type { DatabaseContext } from "./interfaces/DatabaseContext.ts";
import type { TenantTransactionInput } from "./interfaces/TenantTransactionInput.ts";
import { tenantIdSetting } from "./tenantIdSetting.ts";

/**
 * Runs the work of one state change in a transaction of the given tenant:
 * sets `app.tenant_id` for this transaction only (`SET LOCAL`), so
 * row-level security admits only that tenant's rows, and commits the data
 * change and its outbox messages (`emitEvent`, `enqueueRelationshipWrite`)
 * together. Services own this call; repositories get the transaction.
 */
export function withTenantTransaction<TResult>(
  context: DatabaseContext,
  input: TenantTransactionInput<TResult>,
): Promise<TResult> {
  return context.database.transaction(async (database) => {
    await database.execute(sql`select set_config(${tenantIdSetting}, ${input.tenantId}, true)`);
    return input.work({ tenantId: input.tenantId, database });
  });
}
