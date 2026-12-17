import { startPollingWorker } from "@fundusstack/events-server";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { tracedContextOf } from "../../../shared/tracedContextOf.ts";
import type { BackgroundWorker } from "../../../shared/startup/interfaces/BackgroundWorker.ts";
import { listTenantIds } from "../../../repositories/listTenantIds.ts";
import { deleteExpiredNotifications } from "../repositories/deleteExpiredNotifications.ts";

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
    intervalMs: context.config.durations.notificationPurge,
    logger: context.logger,
    name: "notification-purge",
    telemetry: context.telemetry,
  });
}

/** One transaction per tenant, so no transaction reaches the rows of two. */
async function purgeExpired(context: ApplicationContext): Promise<void> {
  const createdBefore = new Date(Date.now() - context.config.durations.notificationRetention);
  for (const tenantId of await listTenantIds(context)) {
    await withTenantTransaction(context, {
      tenantId,
      work: (transaction) => deleteExpiredNotifications(transaction, { createdBefore }),
    });
  }
}
