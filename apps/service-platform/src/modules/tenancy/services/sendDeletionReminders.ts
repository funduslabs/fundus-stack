import { attempt } from "@fundusstack/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { sendMail } from "../../../services/sendMail.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { updateProductDeletion } from "../../../repositories/updateProductDeletion.ts";
import { updateDeletionRemindedAt } from "../repositories/updateDeletionRemindedAt.ts";
import type { IWaitingDeletions } from "../interfaces/IWaitingDeletions.ts";
import { tryLockDeletionReminders } from "../repositories/tryLockDeletionReminders.ts";
import { consoleLinkOf } from "./consoleLinkOf.ts";
import { listWaitingDeletions } from "./listWaitingDeletions.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Reminds the operators by email of what waits to be deleted: once one
 * tenant or product has waited `durations.deletionReminder` (a week) since
 * it was marked or disabled, or since the last reminder of it, every
 * operator gets one mail that lists everything that waits, each with the
 * link to its page of the operators' console, so at most one mail a week. An installation without
 * operators sends none. It records the reminder when at least one operator got
 * the mail; else the next round tries again. One replica at a time.
 *
 * @param context - The context of the worker's round, used to mail and log.
 */
export async function sendDeletionReminders(context: IWorkContext): Promise<void> {
  if (usePlatformConfig().operators.length === 0) return;
  await useDatabase().transaction(async (database) => {
    if (!(await tryLockDeletionReminders(database))) return;
    const waiting = await listWaitingDeletions(context);
    const due = Date.now() - usePlatformConfig().durations.deletionReminder;
    if (!waiting.items.some((item) => item.since.getTime() <= due)) return;
    if (await mailOperators(context, waiting)) await recordReminder(context, waiting);
  });
}

/** Mails the list to every operator; whether at least one mail went out. */
async function mailOperators(context: IWorkContext, waiting: IWaitingDeletions): Promise<boolean> {
  const deletionsLink = consoleLinkOf("/deletions");
  const text = [
    "These wait to be deleted for good. Nothing is deleted by itself: an operator starts or cancels each deletion.",
    "",
    ...waiting.items.map((item) => item.line),
    ...(deletionsLink === undefined ? [] : ["", `Every pending deletion: ${deletionsLink}`]),
  ].join("\n");
  let isSent = false;
  for (const to of usePlatformConfig().operators) {
    const mailed = await attempt(() => sendMail({ to, subject: "Waiting to be deleted", text }));
    if (mailed.isOk) isSent = true;
    else context.logger.warn("deletion reminder mail failed", { error: mailed.error });
  }
  return isSent;
}

/** Records on every listed tenant and product that operators were reminded now. */
async function recordReminder(context: IWorkContext, waiting: IWaitingDeletions): Promise<void> {
  await updateDeletionRemindedAt(waiting.tenantIds);
  const remindedAt = new Date();
  for (const { tenantId, product } of waiting.products) {
    await withTenantTransaction(context, {
      tenantId,
      work: (transaction) => updateProductDeletion(transaction, { product, changes: { remindedAt } }),
    });
  }
}
