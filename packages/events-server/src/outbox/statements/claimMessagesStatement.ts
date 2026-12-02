import type { OutboxStatement } from "../interfaces/OutboxStatement.ts";
import type { ClaimInput } from "./interfaces/ClaimInput.ts";

/**
 * Claims the next due messages that no replica holds (`FOR UPDATE SKIP
 * LOCKED`, then a lease), oldest first (`UPDATE … RETURNING` alone keeps no
 * order), so a batch is delivered in commit order. A replica that dies
 * leaves its messages to the others once the lease ends.
 */
export function claimMessagesStatement(table: string, input: ClaimInput): OutboxStatement {
  return {
    text: `with claimed as (
  update ${table}
  set attempts = attempts + 1, locked_until = now() + $1::double precision * interval '1 millisecond'
  where (tenant_id, id) in (
    select tenant_id, id from ${table}
    where status = 'pending' and available_at <= now() and (locked_until is null or locked_until < now())
    order by created_at
    limit $2::integer
    for update skip locked
  )
  returning tenant_id, id, payload, attempts, created_at
)
select tenant_id as "tenantId", id, payload, attempts from claimed order by created_at, id`,
    values: [input.leaseMs, input.limit],
  };
}
