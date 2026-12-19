import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { listAllProductDeletions } from "../../../repositories/listAllProductDeletions.ts";
import type { ITenantProductDeletion } from "../../../interfaces/ITenantProductDeletion.ts";
import { findTenantById } from "../../../repositories/findTenantById.ts";
import { listTenantsAwaitingDeletion } from "../repositories/listTenantsAwaitingDeletion.ts";
import type { ITenantAwaitingDeletion } from "../interfaces/ITenantAwaitingDeletion.ts";
import { unconfirmedServicesOf } from "../services/unconfirmedServicesOf.ts";
import type { IDeletionReminderItem } from "../interfaces/IDeletionReminderItem.ts";
import type { IWaitingDeletions } from "../interfaces/IWaitingDeletions.ts";

/**
 * Every tenant marked for deletion or being deleted, and every disabled
 * product whose data waits to be deleted in a tenant that is neither (the
 * tenant's line covers those).
 *
 * @param context - The context of the work, used to read each tenant's state.
 * @returns The lines of the reminder and the tenants and products they list.
 */
export async function listWaitingDeletions(context: IWorkContext): Promise<IWaitingDeletions> {
  const tenants = await listTenantsAwaitingDeletion();
  const items: IDeletionReminderItem[] = [];
  for (const tenant of tenants) items.push(await tenantItemOf(context, tenant));
  const products: ITenantProductDeletion[] = [];
  for (const deletion of await listAllProductDeletions()) {
    if (tenants.some((tenant) => tenant.id === deletion.tenantId)) continue;
    const tenant = await findTenantById({ tenantId: deletion.tenantId });
    if (tenant === undefined) continue;
    products.push(deletion);
    items.push({
      line: `- Product ${deletion.product} of organization ${tenant.name} (${tenant.slug}): ${productStateOf(deletion)}`,
      since: deletion.remindedAt ?? deletion.disabledAt,
    });
  }
  return { items, tenantIds: tenants.map((tenant) => tenant.id), products };
}

/** The line of a tenant: since when it is marked, or which services its deletion waits for. */
async function tenantItemOf(
  context: IWorkContext,
  tenant: ITenantAwaitingDeletion,
): Promise<IDeletionReminderItem> {
  const markedAt = tenant.markedForDeletionAt ?? new Date();
  const state =
    tenant.status === "being_deleted"
      ? `being deleted; not confirmed by: ${(
          await withTenantTransaction(context, {
            tenantId: tenant.id,
            work: (transaction) => unconfirmedServicesOf(transaction),
          })
        ).join(", ")}`
      : `marked for deletion on ${dayOf(markedAt)}; ${allowedFrom(markedAt)}`;
  return {
    line: `- Organization ${tenant.name} (${tenant.slug}): ${state}`,
    since: tenant.deletionRemindedAt ?? markedAt,
  };
}

/** What the line of a product says. */
function productStateOf(deletion: ITenantProductDeletion): string {
  if (deletion.purgeDueAt === null) {
    return `disabled on ${dayOf(deletion.disabledAt)}; ${allowedFrom(deletion.disabledAt)}`;
  }
  return deletion.confirmedAt === null
    ? `its data is being deleted; not confirmed by: ${deletion.product}`
    : "its data is being deleted";
}

/** When the final deletion can start. */
function allowedFrom(since: Date): string {
  const allowedAt = new Date(since.getTime() + usePlatformConfig().durations.deletionPeriod);
  return Date.now() >= allowedAt.getTime()
    ? "an operator can start the final deletion"
    : `the final deletion can start on ${dayOf(allowedAt)}`;
}

/** The day of a date, `2026-01-31` (UTC). */
function dayOf(date: Date): string {
  return date.toISOString().slice(0, 10);
}
