import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { hasPendingMessages } from "../../../repositories/hasPendingMessages.ts";
import type { IDeleteConfirmedTenantArgs } from "../interfaces/IDeleteConfirmedTenantArgs.ts";
import type { ITenantBeingDeleted } from "../interfaces/ITenantBeingDeleted.ts";
import { PURGE_DUE_REPEAT_MS } from "../../../constants/PURGE_DUE_REPEAT_MS.ts";
import { claimTenantBeingDeleted } from "../repositories/claimTenantBeingDeleted.ts";
import { deleteTenantRows } from "../repositories/deleteTenantRows.ts";
import { listTenantObjects } from "../repositories/listTenantObjects.ts";
import { updatePurgeDueAt } from "../repositories/updatePurgeDueAt.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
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
 * @param context - The logger and span of the work.
 * @param input - The tenant, the tables of its data and the writes of access.
 * @returns Whether it deleted the tenant, or why it failed.
 */
export function deleteConfirmedTenant(
  context: IWorkContext,
  input: IDeleteConfirmedTenantArgs,
): Promise<IResult<boolean, IRequestError>> {
  const { tenantId, tables } = input;
  return runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<boolean, IRequestError>> => {
      const tenant = await claimTenantBeingDeleted(transaction);
      if (tenant === undefined || !isPeriodOver(tenant)) return ok(false);
      if ((await unconfirmedServicesOf(transaction)).length > 0) {
        await repeatPurgeDue({ transaction, tenant });
        return ok(false);
      }
      if (await hasPendingMessages(transaction)) return ok(false);
      const covered = await assertDeletionCoversSchema(transaction, tables);
      if (!covered.isOk) return covered;
      const relationships = await input.access.deleteTenantRelationships({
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
function isPeriodOver(tenant: ITenantBeingDeleted): boolean {
  const markedAt = tenant.markedForDeletionAt?.getTime();
  return markedAt !== undefined && Date.now() >= markedAt + usePlatformConfig().durations.deletionPeriod;
}

/** Emits `platform.tenant.purge_due` again when the last one is 24 hours old. */
async function repeatPurgeDue(input: {
  readonly transaction: ITenantTransaction;
  readonly tenant: ITenantBeingDeleted;
}): Promise<void> {
  const { transaction, tenant } = input;
  if (tenant.purgeDueAt !== null && Date.now() < tenant.purgeDueAt.getTime() + PURGE_DUE_REPEAT_MS) return;
  await updatePurgeDueAt(transaction, new Date());
  await startTenantPurge(transaction, { actor: SYSTEM_ACTOR });
}
