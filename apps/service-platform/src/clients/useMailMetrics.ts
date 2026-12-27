import { type IMemoized, memoize } from "@fundusstack/platform-sdk/core";
import { MAIL_KINDS } from "@fundusstack/server-sdk/mail";
import { MAIL_HANDOVER_BUCKETS } from "../constants/MAIL_HANDOVER_BUCKETS.ts";
import { MAIL_OUTCOMES } from "../constants/MAIL_OUTCOMES.ts";
import type { IMailMetrics } from "../interfaces/IMailMetrics.ts";
import { useTelemetry } from "./useTelemetry.ts";

/**
 * The counters and the histogram of the mail worker, on the Prometheus
 * endpoint as `fundus_platform_mail_outcomes_total` (by `kind` and
 * `outcome`: `handed_over`, `refused`, `expired`, `unreadable`),
 * `fundus_platform_mail_attempt_failures_total` (by `kind` and
 * `error_type`: the status of the mail service, `unreachable` or
 * `key_ring_unavailable`) and `fundus_platform_mail_handover_duration`
 * (by `kind`). No attribute names a mail, a tenant or an address
 * (policy § 10.8 (1)). Every outcome of every kind starts at `0`, so
 * `increase()` sees the first refused or expired mail of a replica too. The
 * gauges of the queue are `observeMailQueue`.
 */
export const useMailMetrics: IMemoized<IMailMetrics> = memoize(() => {
  const { meter } = useTelemetry();
  const outcomes = meter.createCounter("fundus.platform.mail.outcomes", {
    description: "Mails that left the queue, by kind and outcome",
  });
  for (const kind of MAIL_KINDS) {
    for (const outcome of MAIL_OUTCOMES) outcomes.add(0, { kind, outcome });
  }
  return {
    outcomes,
    failedAttempts: meter.createCounter("fundus.platform.mail.attempt.failures", {
      description: "Attempts that did not hand a mail over and are repeated, by kind and error type",
    }),
    handoverDuration: meter.createHistogram("fundus.platform.mail.handover.duration", {
      description: "Time from writing a mail to handing it over to the mail service, by kind",
      unit: "s",
      advice: { explicitBucketBoundaries: [...MAIL_HANDOVER_BUCKETS] },
    }),
  };
});
