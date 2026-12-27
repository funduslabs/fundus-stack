import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";
import { claimableCondition } from "./claimableCondition.ts";
import type { IClaim } from "../interfaces/IClaim.ts";

/**
 * Claims the claimable relationship writes and deletes of one tenant,
 * like `claimMessagesStatement`, including those reserved for the request
 * that queued them; by `claimableCondition` that is at most the oldest
 * pending one.
 *
 * @param table - The name of the outbox table.
 * @param tenantId - The tenant whose relationship messages are claimed.
 * @param input - How long the replica holds the messages and how many it claims at most.
 * @returns The SQL statement with its values.
 */
export function claimTenantRelationshipsStatement(
  table: string,
  tenantId: string,
  input: IClaim,
): IOutboxStatement {
  return {
    text: `with claimed as (
  update ${table}
  set attempts = attempts + 1, locked_until = now() + $1::double precision * interval '1 millisecond'
  where (tenant_id, id) in (
    select candidate.tenant_id, candidate.id from ${table} candidate
    where candidate.tenant_id = $3
      and candidate.payload->>'kind' in ('relationshipWrite', 'relationshipDelete')
      and ${claimableCondition(table, { isReserved: true })}
    order by candidate.position
    limit $2::integer
    for update of candidate skip locked
  )
  returning tenant_id, id, payload, attempts, position
)
select tenant_id as "tenantId", id, payload, attempts from claimed order by position`,
    values: [input.leaseMs, input.limit, tenantId],
  };
}
