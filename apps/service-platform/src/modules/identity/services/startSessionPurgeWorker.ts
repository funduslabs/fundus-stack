import { startPollingWorker } from "@fundusstack/events-server";
import { withSessionPurgeTransaction } from "../../../shared/database/withSessionPurgeTransaction.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { tracedContextOf } from "../../../shared/tracedContextOf.ts";
import type { BackgroundWorker } from "../../../shared/startup/interfaces/BackgroundWorker.ts";
import { deleteExpiredSessions } from "../repositories/deleteExpiredSessions.ts";
import { deleteExpiredSignIns } from "../repositories/deleteExpiredSignIns.ts";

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
    intervalMs: context.config.durations.sessionPurge,
    logger: context.logger,
    name: "sessionPurge",
    telemetry: context.telemetry,
  });
}

/** One transaction for all partitions, so a round takes no longer with more tenants. */
async function purgeExpired(context: ApplicationContext): Promise<void> {
  const expiredBefore = new Date(Date.now() - context.config.durations.sessionRetention);
  await withSessionPurgeTransaction(context, async (database) => {
    await deleteExpiredSessions(database, { expiredBefore });
    await deleteExpiredSignIns(database, { expiredBefore });
  });
}
