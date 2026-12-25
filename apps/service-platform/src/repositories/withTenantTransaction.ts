import type { IDatabaseContext } from "../interfaces/IDatabaseContext.ts";
import type { IWithTenantTransactionArgs } from "../interfaces/IWithTenantTransactionArgs.ts";
import { useDatabase } from "../clients/useDatabase.ts";
import { runAsTenant } from "./runAsTenant.ts";

/**
 * Runs the work of one state change in a transaction of the given tenant:
 * sets `app.tenant_id` for this transaction only (`SET LOCAL`), so
 * row-level security admits only that tenant's rows, and commits the data
 * change and its outbox messages (`emitEvent`, `enqueueRelationshipWrite`)
 * together, the events with the `traceparent` of the context's span. Services own this call; repositories get the transaction, and
 * record in it the credentials they revoke, which the gateway forgets.
 * A request whose demo moved to another phase since it was authenticated is
 * refused before the work (`phaseChangeOf`), as a rejected `409`.
 *
 * @param context - The span whose `traceparent` the events carry, absent outside a trace.
 * @param input - The tenant and the work that runs in its transaction.
 * @returns What the work returns, once the transaction is committed.
 */
export function withTenantTransaction<TResult>(
  context: IDatabaseContext,
  input: IWithTenantTransactionArgs<TResult>,
): Promise<TResult> {
  return useDatabase().transaction((database) => runAsTenant(context, { ...input, database }));
}
