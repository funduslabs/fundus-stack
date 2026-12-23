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
import { consoleLinkOf } from "./consoleLinkOf.ts";
import { listWaitingDeletions } from "./listWaitingDeletions.ts";
import { useDatabase } from "../../../clients/useDatabase.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";
import { operatorIdOf } from "../../../services/operatorIdOf.ts";
import { OPERATOR_PARTITION } from "../../../constants/OPERATOR_PARTITION.ts";
import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";

/** The subject of the reminder. */
const REMINDER_SUBJECT = "Waiting to be deleted";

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
    const waiting = await listWaitingDeletions(context);
    const due = Date.now() - usePlatformConfig().durations.deletionReminder;
    if (!waiting.items.some((item) => item.since.getTime() <= due)) return;
    if (await mailOperators(context, { waiting, mails: mails.value })) await recordReminder(context, waiting);
  });
}

/**
 * Mails the list to every operator; whether at least one mail went out. With
 * a mail service the mails are queued (`queueReminders`); over SMTP each is
 * sent once.
 */
async function mailOperators(
  context: IWorkContext,
  input: { readonly waiting: IWaitingDeletions; readonly mails: IMailBatch },
): Promise<boolean> {
  const deletionsLink = consoleLinkOf("/deletions");
  const text = [
    "These wait to be deleted for good. Nothing is deleted by itself: an operator starts or cancels each deletion.",
    "",
    ...input.waiting.items.map((item) => item.line),
    ...(deletionsLink === undefined ? [] : ["", `Every pending deletion: ${deletionsLink}`]),
  ].join("\n");
  if (input.mails.isQueued) return queueReminders(context, { mails: input.mails, text });
  let isSent = false;
  for (const to of usePlatformConfig().operators) {
    const mailed = await attempt(() => sendMail({ to, subject: REMINDER_SUBJECT, text }));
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
  input: { readonly mails: IMailBatch; readonly text: string },
): Promise<boolean> {
  const expiresAt = new Date(Date.now() + usePlatformConfig().durations.mailExpiry);
  const queued = await runTenantTransaction(context, {
    tenantId: OPERATOR_PARTITION,
    work: async (transaction): Promise<IResult<void, IRequestError>> => {
      for (const to of usePlatformConfig().operators) {
        const userId = operatorIdOf(to);
        const subject = REMINDER_SUBJECT;
        const mail = { kind: "deletion-reminder" as const, to, userId, topic: userId, subject, expiresAt };
        const added = await input.mails.add(transaction, { ...mail, text: input.text });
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
