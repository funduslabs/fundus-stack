import { attempt } from "@fundusstack/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { sendMail } from "../../../services/sendMail.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { updateProductDeletion } from "../../../repositories/updateProductDeletion.ts";
import { updateDeletionRemindedAt } from "../repositories/updateDeletionRemindedAt.ts";
import { deletionReminderPeriodMs } from "../constants/deletionReminderPeriodMs.ts";
import type { WaitingDeletions } from "../interfaces/WaitingDeletions.ts";
import { tryLockDeletionReminders } from "../repositories/tryLockDeletionReminders.ts";
import { listWaitingDeletions } from "./listWaitingDeletions.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Reminds the operators by email of what waits to be deleted: once one
 * tenant or product has waited a week since it was marked or disabled, or
 * since the last reminder of it, every operator gets one mail that lists
 * everything that waits, so at most one mail a week. An installation without
 * operators sends none. It records the reminder when at least one operator got
 * the mail; else the next round tries again. One replica at a time.
 */
export async function sendDeletionReminders(context: ApplicationContext): Promise<void> {
  if (usePlatformConfig().operators.length === 0) return;
  await useDatabase().transaction(async (database) => {
    if (!(await tryLockDeletionReminders(database))) return;
    const waiting = await listWaitingDeletions(context);
    const due = Date.now() - deletionReminderPeriodMs;
    if (!waiting.items.some((item) => item.since.getTime() <= due)) return;
    if (await mailOperators(context, waiting)) await recordReminder(context, waiting);
  });
}

/** Mails the list to every operator; whether at least one mail went out. */
async function mailOperators(context: ApplicationContext, waiting: WaitingDeletions): Promise<boolean> {
  const text = [
    "These wait to be deleted for good. Nothing is deleted by itself: an operator starts or cancels each deletion.",
    "",
    ...waiting.items.map((item) => item.line),
    ...(usePlatformConfig().operatorAddress === undefined
      ? []
      : ["", `https://${usePlatformConfig().operatorAddress}`]),
  ].join("\n");
  let sent = false;
  for (const to of usePlatformConfig().operators) {
    const mailed = await attempt(() => sendMail({ to, subject: "Waiting to be deleted", text }));
    if (mailed.isOk) sent = true;
    else context.logger.warn("deletion reminder mail failed", { error: mailed.error });
  }
  return sent;
}

/** Records on every listed tenant and product that operators were reminded now. */
async function recordReminder(context: ApplicationContext, waiting: WaitingDeletions): Promise<void> {
  await updateDeletionRemindedAt(context, waiting.tenantIds);
  const remindedAt = new Date();
  for (const { tenantId, product } of waiting.products) {
    await withTenantTransaction(context, {
      tenantId,
      work: (transaction) => updateProductDeletion(transaction, { product, changes: { remindedAt } }),
    });
  }
}
