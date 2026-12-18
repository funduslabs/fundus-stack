import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";

/**
 * Takes a transaction-scoped advisory lock on the relationship queue of
 * one tenant of one outbox table. Transactions that queue relationship
 * changes of the same tenant then commit one after the other, so their
 * `position` order is their commit order and the dispatcher never sees a
 * younger change while an older one is still uncommitted.
 */
export function lockTenantRelationshipsStatement(table: string, tenantId: string): IOutboxStatement {
  return {
    text: `select pg_advisory_xact_lock(hashtext($1), hashtext($2))`,
    values: [table, tenantId],
  };
}
