import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";

/**
 * Counts the pending relationship writes and deletes of one tenant
 * (`pending`) and tells whether the oldest of them waits in backoff after a
 * failure (`inBackoff`), which holds back all younger ones.
 */
export function countOpenTenantRelationshipsStatement(table: string, tenantId: string): IOutboxStatement {
  return {
    text: `select count(*)::integer as pending,
  coalesce((array_agg(
    available_at > now() and (locked_until is null or locked_until < now()) order by position
  ))[1], false) as "isInBackoff"
from ${table}
where tenant_id = $1 and status = 'pending'
  and payload->>'kind' in ('relationshipWrite', 'relationshipDelete')`,
    values: [tenantId],
  };
}
