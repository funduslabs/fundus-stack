import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";
import type { IOutboxMessageRow } from "../interfaces/IOutboxMessageRow.ts";

/**
 * Inserts one message, pending and due at once.
 */
export function insertMessageStatement(table: string, row: IOutboxMessageRow): IOutboxStatement {
  return {
    text: `insert into ${table} (tenant_id, id, payload) values ($1, $2, $3::text::jsonb)`,
    values: [row.tenantId, row.id, JSON.stringify(row.payload)],
  };
}
