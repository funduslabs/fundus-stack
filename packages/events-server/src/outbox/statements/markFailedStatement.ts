import type { OutboxStatement } from "../interfaces/OutboxStatement.ts";
import type { FailureInput } from "./interfaces/FailureInput.ts";

/** Longest error text kept with a message. */
const MAX_ERROR_LENGTH = 2000;

/**
 * Records a failed attempt: the message is due again after the delay, or
 * `dead` after the last attempt.
 */
export function markFailedStatement(table: string, input: FailureInput): OutboxStatement {
  return {
    text: `update ${table}
set status = $3, available_at = now() + $4::double precision * interval '1 millisecond',
  locked_until = null, last_error = $5
where tenant_id = $1 and id = $2`,
    values: [
      input.tenantId,
      input.id,
      input.dead ? "dead" : "pending",
      input.delayMs,
      input.error.slice(0, MAX_ERROR_LENGTH),
    ],
  };
}
