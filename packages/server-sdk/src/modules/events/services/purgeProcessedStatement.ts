import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";
import type { IPurgeProcessedStatementArgs } from "../interfaces/IPurgeProcessedStatementArgs.ts";

/**
 * Deletes up to `limit` messages processed longer ago than the retention
 * and counts them. `dead` messages stay for inspection.
 *
 * @param table - The name of the outbox table.
 * @param input - The retention of processed messages and the largest number of messages to delete.
 * @returns The SQL statement with its values.
 */
export function purgeProcessedStatement(
  table: string,
  input: IPurgeProcessedStatementArgs,
): IOutboxStatement {
  return {
    text: `with purged as (
  delete from ${table}
  where (tenant_id, id) in (
    select tenant_id, id from ${table}
    where status = 'processed' and processed_at < now() - $1::double precision * interval '1 millisecond'
    limit $2::integer
    for update skip locked
  )
  returning 1
)
select count(*)::integer as count from purged`,
    values: [input.olderThanMs, input.limit],
  };
}
