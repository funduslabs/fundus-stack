import { startPollingWorker } from "@fundusstack/server-sdk/events";
import { withNotificationPurgeTransaction } from "../../../repositories/withNotificationPurgeTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IBackgroundWorker } from "../../../interfaces/IBackgroundWorker.ts";
import { deleteExpiredNotifications } from "../repositories/deleteExpiredNotifications.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";

/**
 * Starts this replica's worker that deletes the notifications of every
 * tenant older than `durations.notificationRetention`, then waits
 * `durations.notificationPurge`. Every replica runs one; deleting the same
 * row twice does no harm.
 *
 * @param context - The context of the work, whose logger the worker uses.
 * @returns The running worker, which the caller stops on shutdown.
 */
export function startNotificationPurgeWorker(context: IWorkContext): IBackgroundWorker {
  return startPollingWorker({
    runRound: async () => {
      await purgeExpired();
      return "idle";
    },
    intervalMs: usePlatformConfig().durations.notificationPurge,
    logger: context.logger,
    name: "notification-purge",
    telemetry: useTelemetry(),
  });
}

/** One transaction for all tenants, so a round takes no longer with more tenants. */
async function purgeExpired(): Promise<void> {
  const createdBefore = new Date(Date.now() - usePlatformConfig().durations.notificationRetention);
  await withNotificationPurgeTransaction((database) =>
    deleteExpiredNotifications(database, { createdBefore }),
  );
}
