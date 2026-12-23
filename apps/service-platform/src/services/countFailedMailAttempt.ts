import { mailKindLabelOf } from "./mailKindLabelOf.ts";
import { useMailMetrics } from "../clients/useMailMetrics.ts";

/**
 * Counts an attempt that did not hand a mail over and will be repeated
 * (`useMailMetrics`), by the kind of the mail and `error.type`: the status
 * the mail service answered, else `unreachable` (no answer in time, or no
 * connection) or `key_ring_unavailable`.
 *
 * @param kind - The kind of the mail.
 * @param errorType - The status of the mail service, or why there was none.
 */
export function countFailedMailAttempt(
  kind: string,
  errorType: number | "unreachable" | "key_ring_unavailable",
): void {
  useMailMetrics().failedAttempts.add(1, { kind: mailKindLabelOf(kind), "error.type": String(errorType) });
}
