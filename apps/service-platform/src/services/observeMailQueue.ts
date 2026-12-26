import { attempt } from "@fundusstack/platform-sdk/core";
import { MAIL_KINDS } from "@fundusstack/server-sdk/mail";
import type { IMailQueueKindStats } from "../interfaces/IMailQueueKindStats.ts";
import { readMailQueueStats } from "../repositories/readMailQueueStats.ts";
import { mailKindLabelOf } from "./mailKindLabelOf.ts";
import { useTelemetry } from "../clients/useTelemetry.ts";

/**
 * Registers the gauges of the mail queue, read from the database whenever
 * metrics are collected: `fundus_platform_mail_queue_size` (waiting mails)
 * and `fundus_platform_mail_queue_oldest_age` (age of the oldest
 * waiting mail, the lag of the queue), by `kind`. Every kind of
 * `MAIL_KINDS` is reported, with `0` while none of it waits, so the lag
 * falls back to zero once the queue is empty. Every replica reports the
 * same queue; a query that fails reports nothing. The mail worker calls it
 * once, on start.
 */
export function observeMailQueue(): void {
  const { meter } = useTelemetry();
  const size = meter.createObservableGauge("fundus.platform.mail.queue.size", {
    description: "Mails waiting in the queue, by kind",
  });
  const oldestAge = meter.createObservableGauge("fundus.platform.mail.queue.oldest_age", {
    description: "Age of the oldest mail waiting in the queue, by kind",
    unit: "s",
  });
  meter.addBatchObservableCallback(
    async (observer) => {
      const stats = await attempt(() => readMailQueueStats());
      if (!stats.isOk) return;
      for (const [kind, kindStats] of statsByLabel(stats.value)) {
        observer.observe(size, kindStats.waiting, { kind });
        observer.observe(oldestAge, kindStats.oldestAgeSeconds, { kind });
      }
    },
    [size, oldestAge],
  );
}

/** The stats by kind label: every known kind, zero when none waits, and `other` when an unknown kind waits. */
function statsByLabel(stats: readonly IMailQueueKindStats[]): Map<string, Omit<IMailQueueKindStats, "kind">> {
  const byLabel = new Map<string, Omit<IMailQueueKindStats, "kind">>(
    MAIL_KINDS.map((kind) => [kind, { waiting: 0, oldestAgeSeconds: 0 }]),
  );
  for (const { kind, waiting, oldestAgeSeconds } of stats) {
    const label = mailKindLabelOf(kind);
    const known = byLabel.get(label) ?? { waiting: 0, oldestAgeSeconds: 0 };
    byLabel.set(label, {
      waiting: known.waiting + waiting,
      oldestAgeSeconds: Math.max(known.oldestAgeSeconds, oldestAgeSeconds),
    });
  }
  return byLabel;
}
