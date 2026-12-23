import type { IMailOutcome } from "../interfaces/IMailOutcome.ts";
import { mailKindLabelOf } from "./mailKindLabelOf.ts";
import { useMailMetrics } from "../clients/useMailMetrics.ts";

/**
 * Counts a mail that left the queue by its kind and outcome
 * (`useMailMetrics`); a mail handed over also records the seconds since it
 * was written.
 *
 * @param mail - The kind of the mail and, for a hand-over, when it was written.
 * @param outcome - How it left the queue.
 */
export function countMailOutcome(
  mail: { readonly kind: string; readonly createdAt?: Date },
  outcome: IMailOutcome,
): void {
  const kind = mailKindLabelOf(mail.kind);
  const metrics = useMailMetrics();
  metrics.outcomes.add(1, { kind, outcome });
  if (outcome === "handed_over" && mail.createdAt !== undefined) {
    metrics.handoverDuration.record(Math.max(0, (Date.now() - mail.createdAt.getTime()) / 1000), { kind });
  }
}
