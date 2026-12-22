import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";
import { claimableCondition } from "./claimableCondition.ts";
import type { IClaim } from "../interfaces/IClaim.ts";

/**
 * Claims the next claimable messages (`claimableCondition`) that no other
 * transaction locks (`FOR UPDATE SKIP LOCKED`), then leases them, and
 * returns them in queue order (`position`; `UPDATE … RETURNING` alone keeps
 * no order). A replica that dies leaves its messages to the others once
 * the lease ends. With `isWithoutRelationships` it claims only events.
 *
 * @param table - The name of the outbox table.
 * @param input - How long the replica holds the messages, how many it claims at most and whether it leaves relationship changes alone.
 * @returns The SQL statement with its values.
 */
export function claimMessagesStatement(
  table: string,
  input: IClaim & { readonly isWithoutRelationships?: boolean },
): IOutboxStatement {
  const kinds =
    input.isWithoutRelationships === true ? "\n      and candidate.payload->>'kind' = 'event'" : "";
  return {
    text: `with claimed as (
  update ${table}
  set attempts = attempts + 1, locked_until = now() + $1::double precision * interval '1 millisecond'
  where (tenant_id, id) in (
    select candidate.tenant_id, candidate.id from ${table} candidate
    where ${claimableCondition(table)}${kinds}
    order by candidate.position
    limit $2::integer
    for update of candidate skip locked
  )
  returning tenant_id, id, payload, attempts, position
)
select tenant_id as "tenantId", id, payload, attempts from claimed order by position`,
    values: [input.leaseMs, input.limit],
  };
}
