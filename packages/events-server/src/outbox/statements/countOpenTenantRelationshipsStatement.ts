import type { OutboxStatement } from "../interfaces/OutboxStatement.ts";

/**
 * Counts the relationship writes and deletes of one tenant that are
 * pending and due, whether a replica holds them or not.
 */
export function countOpenTenantRelationshipsStatement(table: string, tenantId: string): OutboxStatement {
  return {
    text: `select count(*)::integer as count from ${table}
where tenant_id = $1 and status = 'pending' and available_at <= now()
  and payload->>'kind' in ('relationshipWrite', 'relationshipDelete')`,
    values: [tenantId],
  };
}
