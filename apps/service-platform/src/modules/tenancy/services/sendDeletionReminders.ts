import { attempt, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { sendMail } from "../../../services/sendMail.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { updateProductDeletion } from "../../../repositories/updateProductDeletion.ts";
import { updateDeletionRemindedAt } from "../repositories/updateDeletionRemindedAt.ts";
import type { IWaitingDeletions } from "../interfaces/IWaitingDeletions.ts";
import { tryLockDeletionReminders } from "../repositories/tryLockDeletionReminders.ts";
import { deletionReminderMessageOf } from "./deletionReminderMessageOf.ts";
import { listWaitingDeletions } from "./listWaitingDeletions.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";
import { operatorIdOf } from "../../../services/operatorIdOf.ts";
import { OPERATOR_PARTITION } from "../../../constants/OPERATOR_PARTITION.ts";
import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { INewMail } from "../../../interfaces/INewMail.ts";
import { mailContentOf } from "../../../services/mailContentOf.ts";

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
  const mails = await openMailBatch(OPERATOR_PARTITION);
  if (!mails.isOk) {
    context.logger.warn("deletion reminder not queued", { code: mails.error.code });
    return;
  }
  await useDatabase().transaction(async (database) => {
    if (!(await tryLockDeletionReminders(database))) return;
    const waiting = await listWaitingDeletions(context, usePlatformConfig().mail.operatorLanguage);
    const due = Date.now() - usePlatformConfig().durations.deletionReminder;
    if (!waiting.items.some((item) => item.since.getTime() <= due)) return;
    if (await mailOperators(context, { waiting, mails: mails.value })) await recordReminder(context, waiting);
  });
}

/**
 * Mails the list to every operator, in the language of operators
 * (`platform.mail.operatorLanguage`); whether at least one mail went out. With a
 * mail service the mails are queued (`queueReminders`); over SMTP each is
 * sent once.
 */
async function mailOperators(
  context: IWorkContext,
  input: { readonly waiting: IWaitingDeletions; readonly mails: IMailBatch },
): Promise<boolean> {
  const { durations, mail, operators } = usePlatformConfig();
  const expiresAt = new Date(Date.now() + durations.mailExpiry);
  const language = mail.operatorLanguage;
  const message = deletionReminderMessageOf(input.waiting, language);
  const reminders = operators.map((to): INewMail => {
    const userId = operatorIdOf(to);
    return { kind: "deletion-reminder", to, userId, topic: userId, language, message, expiresAt };
  });
  if (input.mails.isQueued) return queueReminders(context, { mails: input.mails, reminders });
  let isSent = false;
  for (const reminder of reminders) {
    const { subject, html, text } = mailContentOf(reminder);
    const mailed = await attempt(() => sendMail({ to: reminder.to, subject, html, text }));
    if (mailed.isOk) isSent = true;
    else context.logger.warn("deletion reminder mail failed", { error: mailed.error });
  }
  return isSent;
}

/**
 * Queues the reminder for every operator in one transaction of the operator
 * partition, each replacing a reminder of the operator that still waits;
 * whether they were queued.
 */
async function queueReminders(
  context: IWorkContext,
  input: { readonly mails: IMailBatch; readonly reminders: readonly INewMail[] },
): Promise<boolean> {
  const queued = await runTenantTransaction(context, {
    tenantId: OPERATOR_PARTITION,
    work: async (transaction): Promise<IResult<void, IRequestError>> => {
      for (const reminder of input.reminders) {
        const added = await input.mails.add(transaction, reminder);
        if (!added.isOk) return added;
      }
      return ok(undefined);
    },
  });
  if (!queued.isOk) context.logger.warn("deletion reminder not queued", { code: queued.error.code });
  return queued.isOk;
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
