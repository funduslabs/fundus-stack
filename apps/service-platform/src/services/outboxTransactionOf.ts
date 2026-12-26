import type { IOutboxTransaction } from "@fundusstack/server-sdk/events";
import type { ITenantTransaction } from "../interfaces/ITenantTransaction.ts";
import { executeStatement } from "../repositories/executeStatement.ts";

/**
 * The tenant transaction of a state change as the outbox writes into it.
 *
 * @param transaction - The tenant transaction of the change.
 * @returns The outbox's view of it: tenant, statement execution and trace parent.
 */
export function outboxTransactionOf(transaction: ITenantTransaction): IOutboxTransaction {
  return {
    tenantId: transaction.tenantId,
    execute: (statement) => executeStatement(transaction.database, statement),
    ...(transaction.traceparent === undefined ? {} : { traceparent: transaction.traceparent }),
  };
}
