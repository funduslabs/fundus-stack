import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runAsTenant } from "../../../repositories/runAsTenant.ts";
import { runTransaction } from "../../../repositories/runTransaction.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IPlatformTransaction } from "../../../interfaces/IPlatformTransaction.ts";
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
import { OPERATOR_MAIL_PARTITION } from "../../../constants/OPERATOR_MAIL_PARTITION.ts";
import { OPERATOR_PARTITION } from "../../../constants/OPERATOR_PARTITION.ts";
import type { IMailBatch } from "../../../interfaces/IMailBatch.ts";
import type { INewMail } from "../../../interfaces/INewMail.ts";

/**
 * Reminds the operators by email of what waits to be deleted: once one
 * tenant or product has waited `durations.deletionReminder` (a week) since
 * it was marked or disabled, or since the last reminder of it, every
 * operator gets one mail that lists everything that waits, each with the
 * link to its page of the operators' console, so at most one mail a week. An installation without
 * operators sends none. One replica at a time, in one transaction with one
 * connection of the pool, which reads, queues the mails for the worker
 * `mailDelivery` and records the reminder: the mails are queued exactly when
 * it is recorded, and a round that fails leaves both to the next one. Nothing
 * is sent while the transaction is open.
 *
 * @param context - The context of the worker's round, used to mail and log.
 */
export async function sendDeletionReminders(context: IWorkContext): Promise<void> {
  if (usePlatformConfig().operators.length === 0) return;
  const mails = await openMailBatch(OPERATOR_MAIL_PARTITION);
  if (!mails.isOk) {
    context.logger.warn("deletion reminder not queued", { code: mails.error.code });
    return;
  }
  const reminded = await runTransaction(useDatabase(), async (database) => {
    if (!(await tryLockDeletionReminders(database))) return ok(undefined);
    return remindOperators(context, { database, mails: mails.value });
  });
  if (!reminded.isOk) context.logger.warn("deletion reminder not queued", { error: reminded.error });
}

/** Queues and records the reminder, when one is due, in the transaction that holds the lock. */
async function remindOperators(
  context: IWorkContext,
  input: { readonly database: IPlatformTransaction; readonly mails: IMailBatch },
): Promise<IResult<void, IRequestError>> {
  const { database, mails } = input;
  const { durations, mail } = usePlatformConfig();
  const waiting = await listWaitingDeletions(context, { database, language: mail.operatorLanguage });
  const due = Date.now() - durations.deletionReminder;
  if (!waiting.items.some((item) => item.since.getTime() <= due)) return ok(undefined);
  const queued = await runAsTenant(context, {
    database,
    tenantId: OPERATOR_PARTITION,
    work: (transaction) => queueReminders(transaction, { mails, reminders: remindersOf(waiting) }),
  });
  if (queued.isOk) await recordReminder(context, { database, waiting });
  return queued;
}

/** The mail with the list for every operator, in the language of operators (`platform.mail.operatorLanguage`). */
function remindersOf(waiting: IWaitingDeletions): readonly INewMail[] {
  const { durations, mail, operators } = usePlatformConfig();
  const expiresAt = new Date(Date.now() + durations.mailExpiry);
  const language = mail.operatorLanguage;
  const message = deletionReminderMessageOf(waiting, language);
  return operators.map((to): INewMail => {
    const userId = operatorIdOf(to);
    return { kind: "deletion-reminder", to, userId, topic: userId, language, message, expiresAt };
  });
}

/** Queues the reminders in the operator partition, each replacing a reminder of the operator that still waits. */
async function queueReminders(
  transaction: ITenantTransaction,
  input: { readonly mails: IMailBatch; readonly reminders: readonly INewMail[] },
): Promise<IResult<void, IRequestError>> {
  for (const reminder of input.reminders) {
    const added = await input.mails.add(transaction, reminder);
    if (!added.isOk) return added;
  }
  return ok(undefined);
}

/** Records on every listed tenant and product that operators were reminded now. */
async function recordReminder(
  context: IWorkContext,
  input: { readonly database: IPlatformTransaction; readonly waiting: IWaitingDeletions },
): Promise<void> {
  const { database, waiting } = input;
  await updateDeletionRemindedAt(database, waiting.tenantIds);
  const remindedAt = new Date();
  for (const { tenantId, product } of waiting.products) {
    await runAsTenant(context, {
      database,
      tenantId,
      work: (transaction) => updateProductDeletion(transaction, { product, changes: { remindedAt } }),
    });
  }
}
