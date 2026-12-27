import { startPollingWorker } from "@fundusstack/server-sdk/events";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import { tracedContextOf } from "../../../services/tracedContextOf.ts";
import type { IBackgroundWorker } from "../../../interfaces/IBackgroundWorker.ts";
import { listAllProductDeletions } from "../../../repositories/listAllProductDeletions.ts";
import type { IStartDataDeletionWorkerArgs } from "../interfaces/IStartDataDeletionWorkerArgs.ts";
import { deleteConfirmedProductData } from "./deleteConfirmedProductData.ts";
import { sendDeletionReminders } from "./sendDeletionReminders.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";

/**
 * Starts this replica's worker of what waits to be deleted: every
 * `durations.tenantDeletionPoll` it does the platform's part of the final
 * deletions of products' data whose product confirmed
 * (`deleteConfirmedProductData`) and reminds the operators when a week has
 * passed (`sendDeletionReminders`). A product that fails is logged and tried
 * again; it holds back no other.
 *
 * @param context - The context of the work, whose logger the worker uses.
 * @param input - The writes of access and of the secret store, which the deletion of a product's data needs.
 * @returns The running worker, which the caller stops on shutdown.
 */
export function startDataDeletionWorker(
  context: IWorkContext,
  input: IStartDataDeletionWorkerArgs,
): IBackgroundWorker {
  return startPollingWorker({
    runRound: (trace) => runDeletionRound(tracedContextOf(context, trace), input),
    intervalMs: usePlatformConfig().durations.tenantDeletionPoll,
    logger: context.logger,
    name: "data-deletion",
    telemetry: useTelemetry(),
  });
}

/** One round: the confirmed deletions of products' data and the reminders; a product that fails is logged. */
async function runDeletionRound(context: IWorkContext, input: IStartDataDeletionWorkerArgs): Promise<"idle"> {
  for (const { tenantId, product, purgeDueAt } of await listAllProductDeletions()) {
    if (purgeDueAt === null) continue;
    const deleted = await deleteConfirmedProductData(context, { ...input, tenantId, product });
    if (!deleted.isOk) {
      context.logger.warn("the deletion of a product's data failed", { tenantId, error: deleted.error });
    } else if (deleted.value) context.logger.info("product data deleted", { tenantId });
  }
  await sendDeletionReminders(context);
  return "idle";
}
