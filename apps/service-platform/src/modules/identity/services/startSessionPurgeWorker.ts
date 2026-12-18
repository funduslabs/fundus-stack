import { startPollingWorker } from "@fundusstack/events-server";
import { withSessionPurgeTransaction } from "../../../repositories/withSessionPurgeTransaction.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import { tracedContextOf } from "../../../services/tracedContextOf.ts";
import type { BackgroundWorker } from "../../../interfaces/BackgroundWorker.ts";
import { deleteExpiredSessions } from "../repositories/deleteExpiredSessions.ts";
import { deleteExpiredSignIns } from "../repositories/deleteExpiredSignIns.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";

/**
 * Starts this replica's worker that deletes sessions and sign-ins of every
 * tenant and of the operators once they have been expired for
 * `durations.sessionRetention`, then waits `durations.sessionPurge`. Every
 * replica runs one; deleting the same row twice does no harm.
 */
export function startSessionPurgeWorker(context: ApplicationContext): BackgroundWorker {
  return startPollingWorker({
    runRound: async (trace) => {
      await purgeExpired(tracedContextOf(context, trace));
      return "idle";
    },
    intervalMs: usePlatformConfig().durations.sessionPurge,
    logger: context.logger,
    name: "sessionPurge",
    telemetry: useTelemetry(),
  });
}

/** One transaction for all partitions, so a round takes no longer with more tenants. */
async function purgeExpired(context: ApplicationContext): Promise<void> {
  const expiredBefore = new Date(Date.now() - usePlatformConfig().durations.sessionRetention);
  await withSessionPurgeTransaction(context, async (database) => {
    await deleteExpiredSessions(database, { expiredBefore });
    await deleteExpiredSignIns(database, { expiredBefore });
  });
}
