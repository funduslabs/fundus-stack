import type { OutboxTransaction } from "@fundusstack/events-server";
import type { TenantTransaction } from "../database/interfaces/TenantTransaction.ts";
import { executeStatement } from "./executeStatement.ts";

/**
 * The tenant transaction of a state change as the outbox writes into it.
 */
export function outboxTransactionOf(transaction: TenantTransaction): OutboxTransaction {
  return {
    tenantId: transaction.tenantId,
    execute: (statement) => executeStatement(transaction.database, statement),
    ...(transaction.traceparent === undefined ? {} : { traceparent: transaction.traceparent }),
  };
}
