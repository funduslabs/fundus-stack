import { withTenantTransaction } from "../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../shared/interfaces/RequestContext.ts";
import type { RealmTransactionInput } from "../interfaces/RealmTransactionInput.ts";
import { partitionOf } from "./partitionOf.ts";

/**
 * Runs work in a transaction of the realm: the tenant of a user, or the
 * operator partition.
 */
export function withRealmTransaction<TResult>(
  context: RequestContext,
  input: RealmTransactionInput<TResult>,
): Promise<TResult> {
  return withTenantTransaction(context, { tenantId: partitionOf(input.realm), work: input.work });
}
