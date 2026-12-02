import type { OutboxStatement } from "../interfaces/OutboxStatement.ts";

/**
 * Records that a claimed message was delivered.
 */
export function markProcessedStatement(table: string, tenantId: string, id: string): OutboxStatement {
  return {
    text: `update ${table}
set status = 'processed', processed_at = now(), locked_until = null, last_error = null
where tenant_id = $1 and id = $2`,
    values: [tenantId, id],
  };
}
