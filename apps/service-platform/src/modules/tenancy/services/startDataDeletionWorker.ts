import { startPollingWorker } from "@fundusstack/events-server";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { tracedContextOf } from "../../../services/tracedContextOf.ts";
import type { BackgroundWorker } from "../../../interfaces/BackgroundWorker.ts";
import { listAllProductDeletions } from "../../../repositories/listAllProductDeletions.ts";
import type { DataDeletionWorkerInput } from "../interfaces/DataDeletionWorkerInput.ts";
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
 */
export function startDataDeletionWorker(
  context: ApplicationContext,
  input: DataDeletionWorkerInput,
): BackgroundWorker {
  return startPollingWorker({
    runRound: (trace) => runDeletionRound(tracedContextOf(context, trace), input),
    intervalMs: usePlatformConfig().durations.tenantDeletionPoll,
    logger: context.logger,
    name: "data-deletion",
    telemetry: useTelemetry(),
  });
}

/** One round: the confirmed deletions of products' data and the reminders; a product that fails is logged. */
async function runDeletionRound(
  context: ApplicationContext,
  input: DataDeletionWorkerInput,
): Promise<"idle"> {
  for (const { tenantId, product, purgeDueAt } of await listAllProductDeletions(context)) {
    if (purgeDueAt === null) continue;
    const deleted = await deleteConfirmedProductData(context, { tenantId, product, access: input.access });
    if (!deleted.isOk) {
      context.logger.warn("the deletion of a product's data failed", {
        tenantId,
        product,
        error: deleted.error,
      });
    } else if (deleted.value) context.logger.info("product data deleted", { tenantId, product });
  }
  await sendDeletionReminders(context);
  return "idle";
}
