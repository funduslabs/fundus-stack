import { startPollingWorker } from "@fundusstack/events-server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { tracedContextOf } from "../../../services/tracedContextOf.ts";
import type { BackgroundWorker } from "../../../interfaces/BackgroundWorker.ts";
import { listTenantIds } from "../../../repositories/listTenantIds.ts";
import { deleteExpiredNotifications } from "../repositories/deleteExpiredNotifications.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";

/**
 * Starts this replica's worker that deletes notifications older than
 * `durations.notificationRetention`, tenant by tenant under row-level
 * security, then waits `durations.notificationPurge`. Every replica runs
 * one; deleting the same row twice does no harm.
 */
export function startNotificationPurgeWorker(context: ApplicationContext): BackgroundWorker {
  return startPollingWorker({
    runRound: async (trace) => {
      await purgeExpired(tracedContextOf(context, trace));
      return "idle";
    },
    intervalMs: usePlatformConfig().durations.notificationPurge,
    logger: context.logger,
    name: "notification-purge",
    telemetry: useTelemetry(),
  });
}

/** One transaction per tenant, so no transaction reaches the rows of two. */
async function purgeExpired(context: ApplicationContext): Promise<void> {
  const createdBefore = new Date(Date.now() - usePlatformConfig().durations.notificationRetention);
  for (const tenantId of await listTenantIds()) {
    await withTenantTransaction(context, {
      tenantId,
      work: (transaction) => deleteExpiredNotifications(transaction, { createdBefore }),
    });
  }
}
