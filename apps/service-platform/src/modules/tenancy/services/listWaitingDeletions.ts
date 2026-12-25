import { runAsTenant } from "../../../repositories/runAsTenant.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IMailLanguage } from "../../../interfaces/IMailLanguage.ts";
import type { IPlatformTransaction } from "../../../interfaces/IPlatformTransaction.ts";
import { readProductDeletions } from "../../../repositories/readProductDeletions.ts";
import type { ITenantProductDeletion } from "../../../interfaces/ITenantProductDeletion.ts";
import { findTenantsByIds } from "../../../repositories/findTenantsByIds.ts";
import { fillMailText } from "../../../services/fillMailText.ts";
import { listTenantsAwaitingDeletion } from "../repositories/listTenantsAwaitingDeletion.ts";
import type { ITenantAwaitingDeletion } from "../interfaces/ITenantAwaitingDeletion.ts";
import { unconfirmedServicesOf } from "../services/unconfirmedServicesOf.ts";
import type { IDeletionReminderItem } from "../interfaces/IDeletionReminderItem.ts";
import type { IWaitingDeletions } from "../interfaces/IWaitingDeletions.ts";
import { DELETION_REMINDER_MAIL_TEXTS } from "../constants/DELETION_REMINDER_MAIL_TEXTS.ts";
import { consoleLinkOf } from "./consoleLinkOf.ts";

/**
 * Every tenant marked for deletion or being deleted, and every disabled
 * product whose data waits to be deleted in a tenant that is neither (the
 * tenant's entry covers those), each with the link to its page of the
 * operators' console (`consoleLinkOf`). Demos and their products are left out
 * when a service manages them (`platform.demos.service`): it deletes them
 * without an operator. Everything is read in the open transaction.
 *
 * @param context - The context of the work, used to read each tenant's state.
 * @param input - The open transaction and the language of the entries.
 * @returns The entries of the reminder and the tenants and products they list.
 */
export async function listWaitingDeletions(
  context: IWorkContext,
  input: { readonly database: IPlatformTransaction; readonly language: IMailLanguage },
): Promise<IWaitingDeletions> {
  const { database, language } = input;
  const texts = DELETION_REMINDER_MAIL_TEXTS[language];
  const shouldLeaveOutDemos = usePlatformConfig().demos.service !== undefined;
  const tenants = await listTenantsAwaitingDeletion(database, { shouldLeaveOutDemos });
  const items: IDeletionReminderItem[] = [];
  for (const tenant of tenants) items.push(await tenantItemOf(context, { ...input, tenant }));
  const products: ITenantProductDeletion[] = [];
  const deletions = (await readProductDeletions(database)).filter(
    (deletion) => !tenants.some((tenant) => tenant.id === deletion.tenantId),
  );
  const others = await findTenantsByIds(database, [...new Set(deletions.map(({ tenantId }) => tenantId))]);
  for (const deletion of deletions) {
    const tenant = others.find(({ id }) => id === deletion.tenantId);
    if (tenant === undefined || (shouldLeaveOutDemos && tenant.isDemo)) continue;
    products.push(deletion);
    const values = { name: tenant.name, slug: tenant.slug, product: deletion.product };
    items.push({
      entry: entryOf(
        fillMailText(texts.product, { ...values, state: productStateOf(deletion, language) }),
        `/tenants/${tenant.id}/products/${deletion.product}`,
      ),
      since: deletion.remindedAt ?? deletion.disabledAt,
    });
  }
  return { items, tenantIds: tenants.map((tenant) => tenant.id), products };
}

/** The entry of a tenant: since when it is marked, or which services its deletion waits for. */
async function tenantItemOf(
  context: IWorkContext,
  input: {
    readonly database: IPlatformTransaction;
    readonly tenant: ITenantAwaitingDeletion;
    readonly language: IMailLanguage;
  },
): Promise<IDeletionReminderItem> {
  const { database, tenant, language } = input;
  const texts = DELETION_REMINDER_MAIL_TEXTS[language];
  const markedAt = tenant.markedForDeletionAt ?? new Date();
  const state =
    tenant.status === "being_deleted"
      ? fillMailText(texts.beingDeleted, {
          services: (
            await runAsTenant(context, {
              database,
              tenantId: tenant.id,
              work: (transaction) => unconfirmedServicesOf(transaction),
            })
          ).join(", "),
        })
      : fillMailText(texts.marked, { day: dayOf(markedAt), allowed: allowedFrom(markedAt, language) });
  return {
    entry: entryOf(
      fillMailText(texts.organization, { name: tenant.name, slug: tenant.slug, state }),
      `/tenants/${tenant.id}`,
    ),
    since: tenant.deletionRemindedAt ?? markedAt,
  };
}

/** An entry of the reminder with the link to its page of the operators' console, when there is an operator address. */
function entryOf(text: string, path: string): IDeletionReminderItem["entry"] {
  return { text, url: consoleLinkOf(path) };
}

/** What the entry of a product says. */
function productStateOf(deletion: ITenantProductDeletion, language: IMailLanguage): string {
  const texts = DELETION_REMINDER_MAIL_TEXTS[language];
  if (deletion.purgeDueAt === null) {
    const day = dayOf(deletion.disabledAt);
    return fillMailText(texts.disabled, { day, allowed: allowedFrom(deletion.disabledAt, language) });
  }
  return deletion.confirmedAt === null
    ? fillMailText(texts.dataUnconfirmed, { services: deletion.product })
    : texts.dataBeingDeleted;
}

/** When the final deletion can start. */
function allowedFrom(since: Date, language: IMailLanguage): string {
  const texts = DELETION_REMINDER_MAIL_TEXTS[language];
  const allowedAt = new Date(since.getTime() + usePlatformConfig().durations.deletionPeriod);
  return Date.now() >= allowedAt.getTime()
    ? texts.canStart
    : fillMailText(texts.startsOn, { day: dayOf(allowedAt) });
}

/** The day of a date, `2026-01-31` (UTC). */
function dayOf(date: Date): string {
  return date.toISOString().slice(0, 10);
}
