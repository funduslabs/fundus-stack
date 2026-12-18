import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { TenantTransaction } from "../../../interfaces/TenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { hasPendingMessages } from "../../../repositories/hasPendingMessages.ts";
import type { DeleteConfirmedTenantInput } from "../interfaces/DeleteConfirmedTenantInput.ts";
import type { TenantBeingDeleted } from "../interfaces/TenantBeingDeleted.ts";
import { purgeDueRepeatMs } from "../../../constants/purgeDueRepeatMs.ts";
import { claimTenantBeingDeleted } from "../repositories/claimTenantBeingDeleted.ts";
import { deleteTenantRows } from "../repositories/deleteTenantRows.ts";
import { listTenantObjects } from "../repositories/listTenantObjects.ts";
import { updatePurgeDueAt } from "../repositories/updatePurgeDueAt.ts";
import { deletionPeriodMs } from "../../../constants/deletionPeriodMs.ts";
import { assertDeletionCoversSchema } from "./assertDeletionCoversSchema.ts";
import { startTenantPurge } from "./startTenantPurge.ts";
import { unconfirmedServicesOf } from "./unconfirmedServicesOf.ts";

/** The actor of the events the platform repeats by itself. */
const SYSTEM_ACTOR = { type: "system" } as const;

/**
 * Deletes a tenant for good, and only when everything holds: an operator
 * started the final deletion, the tenant had been marked for 30 days, every
 * service confirmed, its outbox is worked off and the deletion covers every
 * table with a `tenant_id`. Then its SpiceDB relationships go, then its rows,
 * among them its data keys, then the tenant itself, in one transaction that
 * holds the tenant, so one replica deletes it. While services are missing it
 * emits `platform.tenant.purge_due` again every 24 hours. Every step can be
 * repeated after a failure.
 *
 * @param context - The application context.
 * @param input - The tenant, the tables of its data and the writes of access.
 * @returns Whether it deleted the tenant, or why it failed.
 */
export function deleteConfirmedTenant(
  context: ApplicationContext,
  input: DeleteConfirmedTenantInput,
): Promise<IResult<boolean, RequestError>> {
  const { tenantId, tables } = input;
  return runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<boolean, RequestError>> => {
      const tenant = await claimTenantBeingDeleted(transaction);
      if (tenant === undefined || !isPeriodOver(tenant)) return ok(false);
      if ((await unconfirmedServicesOf(context, transaction)).length > 0) {
        await repeatPurgeDue(context, { transaction, tenant });
        return ok(false);
      }
      if (await hasPendingMessages(transaction)) return ok(false);
      const covered = await assertDeletionCoversSchema(transaction, tables);
      if (!covered.isOk) return covered;
      const relationships = await input.access.deleteTenantRelationships(context, {
        tenantId,
        objects: await listTenantObjects(transaction, tables),
      });
      if (!relationships.isOk) return relationships;
      await deleteTenantRows(transaction, tables);
      return ok(true);
    },
  });
}

/** Whether the tenant has been marked long enough, checked again where the data is deleted. */
function isPeriodOver(tenant: TenantBeingDeleted): boolean {
  const markedAt = tenant.markedForDeletionAt?.getTime();
  return markedAt !== undefined && Date.now() >= markedAt + deletionPeriodMs;
}

/** Emits `platform.tenant.purge_due` again when the last one is 24 hours old. */
async function repeatPurgeDue(
  context: ApplicationContext,
  input: { readonly transaction: TenantTransaction; readonly tenant: TenantBeingDeleted },
): Promise<void> {
  const { transaction, tenant } = input;
  if (tenant.purgeDueAt !== null && Date.now() < tenant.purgeDueAt.getTime() + purgeDueRepeatMs) return;
  await updatePurgeDueAt(transaction, new Date());
  await startTenantPurge(context, transaction, { actor: SYSTEM_ACTOR });
}
