import type { OutboxStatement } from "../interfaces/OutboxStatement.ts";
import type { ClaimInput } from "./interfaces/ClaimInput.ts";

/**
 * Claims the due relationship writes and deletes of one tenant that no
 * replica holds, oldest first, like `claimMessagesStatement`.
 */
export function claimTenantRelationshipsStatement(
  table: string,
  tenantId: string,
  input: ClaimInput,
): OutboxStatement {
  return {
    text: `with claimed as (
  update ${table}
  set attempts = attempts + 1, locked_until = now() + $1::double precision * interval '1 millisecond'
  where (tenant_id, id) in (
    select tenant_id, id from ${table}
    where tenant_id = $3 and status = 'pending' and available_at <= now()
      and (locked_until is null or locked_until < now())
      and payload->>'kind' in ('relationshipWrite', 'relationshipDelete')
    order by created_at
    limit $2::integer
    for update skip locked
  )
  returning tenant_id, id, payload, attempts, created_at
)
select tenant_id as "tenantId", id, payload, attempts from claimed order by created_at, id`,
    values: [input.leaseMs, input.limit, tenantId],
  };
}
