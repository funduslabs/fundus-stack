import type { IResult } from "@fundusstack/core";
import { formatTraceparent, type IRequestError } from "@fundusstack/server";
import { sql } from "drizzle-orm";
import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import type { ITenantTransactionWork } from "../interfaces/ITenantTransactionWork.ts";
import { TENANT_ID_SETTING } from "../constants/TENANT_ID_SETTING.ts";
import { runTransaction } from "./runTransaction.ts";
import { useDatabase } from "../clients/useDatabase.ts";
import { useExchangeRefusals } from "../clients/useExchangeRefusals.ts";
import { usePlatformOutbox } from "../clients/usePlatformOutbox.ts";

/**
 * Runs the work of one state change in a transaction of the given tenant:
 * sets `app.tenant_id` for this transaction only (`SET LOCAL`), so
 * row-level security admits only that tenant's rows, and commits the data
 * change and its outbox messages (`emitEvent`, `enqueueRelationshipWrite`)
 * together, the events with the `traceparent` of the context's span. It
 * rolls back when the work returns `err(…)` (`runTransaction`). Services
 * own this call; repositories get the transaction, and record in it the
 * credentials they revoke, which the gateway forgets.
 *
 * @param context - The pool and the span of the work.
 * @param input - The tenant and the work.
 * @returns The value of the work, or why it failed.
 */
export function runTenantTransaction<TValue, TError extends IRequestError>(
  context: IDatabaseContext,
  input: ITenantTransactionWork<TValue, TError>,
): Promise<IResult<TValue, TError | IRequestError>> {
  return runTransaction(useDatabase(), async (database) => {
    await database.execute(sql`select set_config(${TENANT_ID_SETTING}, ${input.tenantId}, true)`);
    const revokedCredentialHashes: string[] = [];
    const result = await input.work({
      tenantId: input.tenantId,
      database,
      outbox: usePlatformOutbox(),
      recordRevokedCredentials: (hashes) => {
        revokedCredentialHashes.push(...hashes);
      },
      ...(context.trace === undefined ? {} : { traceparent: formatTraceparent(context.trace) }),
    });
    if (result.isOk && revokedCredentialHashes.length > 0) {
      await useExchangeRefusals()(revokedCredentialHashes);
    }
    return result;
  });
}
