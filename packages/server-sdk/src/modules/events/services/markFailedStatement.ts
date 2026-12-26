import type { IOutboxStatement } from "../interfaces/IOutboxStatement.ts";
import type { IMarkFailedStatementArgs } from "../interfaces/IMarkFailedStatementArgs.ts";

/** Longest error text kept with a message. */
const MAX_ERROR_LENGTH = 2000;

/**
 * Records a failed attempt: the message is due again after the delay, or
 * `dead` after the last attempt; like `markProcessedStatement` only while
 * the claim is the latest.
 *
 * @param table - The name of the outbox table.
 * @param input - The claim, the error text, the delay before the next attempt and whether this was the last attempt.
 * @returns The SQL statement with its values.
 */
export function markFailedStatement(table: string, input: IMarkFailedStatementArgs): IOutboxStatement {
  return {
    text: `update ${table}
set status = $3, available_at = now() + $4::double precision * interval '1 millisecond',
  locked_until = null, last_error = $5
where tenant_id = $1 and id = $2 and attempts = $6::integer and status = 'pending'`,
    values: [
      input.tenantId,
      input.id,
      input.isDead ? "dead" : "pending",
      input.delayMs,
      input.error.slice(0, MAX_ERROR_LENGTH),
      input.attempts,
    ],
  };
}
