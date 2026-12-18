import type { OutboxStatement } from "../interfaces/OutboxStatement.ts";
import type { OutboxMessageRow } from "../interfaces/OutboxMessageRow.ts";

/**
 * Inserts one message, pending and due at once.
 */
export function insertMessageStatement(table: string, row: OutboxMessageRow): OutboxStatement {
  return {
    text: `insert into ${table} (tenant_id, id, payload) values ($1, $2, $3::text::jsonb)`,
    values: [row.tenantId, row.id, JSON.stringify(row.payload)],
  };
}
