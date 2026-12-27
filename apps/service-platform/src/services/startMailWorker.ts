import { attempt } from "@fundusstack/platform-sdk/core";
import { startPollingWorker } from "@fundusstack/server-sdk/events";
import { MAIL_CONCURRENCY } from "../constants/MAIL_CONCURRENCY.ts";
import type { IBackgroundWorker } from "../interfaces/IBackgroundWorker.ts";
import type { IClaimedMail } from "../interfaces/IClaimedMail.ts";
import type { IWorkContext } from "../interfaces/IWorkContext.ts";
import { claimDueMails } from "../repositories/claimDueMails.ts";
import { deleteExpiredMails } from "../repositories/deleteExpiredMails.ts";
import { countMailOutcome } from "./countMailOutcome.ts";
import { deliverClaimedMail } from "./deliverClaimedMail.ts";
import { observeMailQueue } from "./observeMailQueue.ts";
import { tracedContextOf } from "./tracedContextOf.ts";
import { usePlatformConfig } from "../clients/usePlatformConfig.ts";
import { useMailMetrics } from "../clients/useMailMetrics.ts";
import { useTelemetry } from "../clients/useTelemetry.ts";

/**
 * Starts this replica's mail worker for the mail service of
 * `platform.mail.service`: deletes expired mails, claims up to
 * `MAIL_CONCURRENCY` due mails of every tenant and of the operators and
 * hands them over at the same time, until none is due; then waits
 * `durations.mailPoll`. Every replica runs one; claiming keeps them from
 * attempting the same mail. Registers the gauges of the queue
 * (`observeMailQueue`) and the counters (`useMailMetrics`) once, so they
 * show before the first mail.
 *
 * @param context - The context of the work, whose logger the worker uses.
 * @returns The running worker, which the caller stops on shutdown.
 */
export function startMailWorker(context: IWorkContext): IBackgroundWorker {
  observeMailQueue();
  useMailMetrics();
  return startPollingWorker({
    runRound: async (trace) => ((await runRound(tracedContextOf(context, trace))) > 0 ? "more" : "idle"),
    intervalMs: usePlatformConfig().durations.mailPoll,
    logger: context.logger,
    name: "mailDelivery",
    telemetry: useTelemetry(),
  });
}

/** Deletes expired mails, claims one round of due ones and hands them over; returns how many it claimed. */
async function runRound(context: IWorkContext): Promise<number> {
  for (const expired of await deleteExpiredMails()) {
    context.logger.error("mail expired", { mailId: expired.id, kind: expired.kind });
    countMailOutcome(expired, "expired");
  }
  const mails = await claimDueMails(MAIL_CONCURRENCY);
  await Promise.all(mails.map((mail) => deliver(context, mail)));
  return mails.length;
}

/** Attempts one claimed mail; a failure is logged by id and kind, and the mail is tried again once its claim runs out. */
async function deliver(context: IWorkContext, mail: IClaimedMail): Promise<void> {
  const delivered = await attempt(() => deliverClaimedMail(context, mail));
  if (!delivered.isOk) {
    const code = delivered.error instanceof Error ? delivered.error.name : "unknown";
    context.logger.warn("mail attempt failed", { mailId: mail.id, kind: mail.kind, code });
  }
}
