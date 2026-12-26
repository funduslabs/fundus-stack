import { startPollingWorker } from "@fundusstack/server-sdk/events";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { tracedContextOf } from "../../../services/tracedContextOf.ts";
import type { IBackgroundWorker } from "../../../interfaces/IBackgroundWorker.ts";
import { listTenantIdsBeingDeleted } from "../repositories/listTenantIdsBeingDeleted.ts";
import { observeDemoContacts } from "./observeDemoContacts.ts";
import { deleteConfirmedTenant } from "./deleteConfirmedTenant.ts";
import type { IStartTenantDeletionWorkerArgs } from "../interfaces/IStartTenantDeletionWorkerArgs.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";

/**
 * Starts this replica's worker of the final deletions: every
 * `durations.tenantDeletionPoll` it deletes the tenants `being_deleted` whose
 * services all confirmed (`deleteConfirmedTenant`). A tenant that fails is
 * logged and tried again; it holds back no other. Like every worker of a
 * module on start, it registers the module's metric (`observeDemoContacts`).
 *
 * @param context - The context of the work, whose logger the worker uses.
 * @param input - The tables with tenant data in deletion order and the writes of access.
 * @returns The running worker, which the caller stops on shutdown.
 */
export function startTenantDeletionWorker(
  context: IWorkContext,
  input: IStartTenantDeletionWorkerArgs,
): IBackgroundWorker {
  observeDemoContacts();
  return startPollingWorker({
    runRound: (trace) => deleteConfirmedTenants(tracedContextOf(context, trace), input),
    intervalMs: usePlatformConfig().durations.tenantDeletionPoll,
    logger: context.logger,
    name: "tenant-deletion",
    telemetry: useTelemetry(),
  });
}

/** One round: deletes every tenant whose services all confirmed; one that fails is logged. */
async function deleteConfirmedTenants(
  context: IWorkContext,
  input: IStartTenantDeletionWorkerArgs,
): Promise<"idle"> {
  for (const tenantId of await listTenantIdsBeingDeleted()) {
    const deleted = await deleteConfirmedTenant(context, {
      tenantId,
      tables: input.tables,
      access: input.access,
    });
    if (!deleted.isOk)
      context.logger.warn("the deletion of a tenant failed", { tenantId, error: deleted.error });
    else if (deleted.value) context.logger.info("tenant deleted", { tenantId });
  }
  return "idle";
}
