import { formatTraceparent } from "@fundusstack/server";
import { sql } from "drizzle-orm";
import type { DatabaseContext } from "../interfaces/DatabaseContext.ts";
import type { TenantTransactionInput } from "../interfaces/TenantTransactionInput.ts";
import { tenantIdSetting } from "../constants/tenantIdSetting.ts";
import { useDatabase } from "../clients/useDatabase.ts";
import { useExchangeRefusals } from "../clients/useExchangeRefusals.ts";
import { usePlatformOutbox } from "../clients/usePlatformOutbox.ts";

/**
 * Runs the work of one state change in a transaction of the given tenant:
 * sets `app.tenant_id` for this transaction only (`SET LOCAL`), so
 * row-level security admits only that tenant's rows, and commits the data
 * change and its outbox messages (`emitEvent`, `enqueueRelationshipWrite`)
 * together, the events with the `traceparent` of the context's span. Services own this call; repositories get the transaction, and
 * record in it the credentials they revoke, which the gateway forgets.
 */
export function withTenantTransaction<TResult>(
  context: DatabaseContext,
  input: TenantTransactionInput<TResult>,
): Promise<TResult> {
  return useDatabase().transaction(async (database) => {
    await database.execute(sql`select set_config(${tenantIdSetting}, ${input.tenantId}, true)`);
    const revokedCredentialHashes: string[] = [];
    const result = await input.work({
      tenantId: input.tenantId,
      database,
      outbox: usePlatformOutbox(),
      revokedCredentialHashes,
      ...(context.trace === undefined ? {} : { traceparent: formatTraceparent(context.trace) }),
    });
    if (revokedCredentialHashes.length > 0) await useExchangeRefusals()(revokedCredentialHashes);
    return result;
  });
}
