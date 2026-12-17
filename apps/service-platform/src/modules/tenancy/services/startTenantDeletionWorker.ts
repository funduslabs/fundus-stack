import { startPollingWorker } from "@fundusstack/events-server";
import type { TenantDataTable } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { tracedContextOf } from "../../../shared/tracedContextOf.ts";
import type { BackgroundWorker } from "../../../shared/startup/interfaces/BackgroundWorker.ts";
import { listTenantIdsBeingDeleted } from "../repositories/listTenantIdsBeingDeleted.ts";
import { deleteConfirmedTenant } from "./deleteConfirmedTenant.ts";

/**
 * Starts this replica's worker of the final deletions: every
 * `durations.tenantDeletionPoll` it deletes the tenants `being_deleted` whose
 * services all confirmed (`deleteConfirmedTenant`). A tenant that fails is
 * logged and tried again; it holds back no other.
 */
export function startTenantDeletionWorker(
  context: ApplicationContext,
  tables: readonly TenantDataTable[],
): BackgroundWorker {
  return startPollingWorker({
    runRound: (trace) => deleteConfirmedTenants(tracedContextOf(context, trace), tables),
    intervalMs: context.config.durations.tenantDeletionPoll,
    logger: context.logger,
    name: "tenant-deletion",
    telemetry: context.telemetry,
  });
}

/** One round: deletes every tenant whose services all confirmed; one that fails is logged. */
async function deleteConfirmedTenants(
  context: ApplicationContext,
  tables: readonly TenantDataTable[],
): Promise<"idle"> {
  for (const tenantId of await listTenantIdsBeingDeleted(context)) {
    try {
      if (await deleteConfirmedTenant(context, { tenantId, tables })) {
        context.logger.info("tenant deleted", { tenantId });
      }
    } catch (error) {
      context.logger.warn("the deletion of a tenant failed", { tenantId, error });
    }
  }
  return "idle";
}
