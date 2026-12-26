import { startPollingWorker } from "@fundusstack/server-sdk/events";
import { withSessionPurgeTransaction } from "../../../repositories/withSessionPurgeTransaction.ts";
import type { IWorkContext } from "../../../interfaces/IWorkContext.ts";
import type { IBackgroundWorker } from "../../../interfaces/IBackgroundWorker.ts";
import { useSignInRefusals } from "../clients/useSignInRefusals.ts";
import { deleteExpiredSessions } from "../repositories/deleteExpiredSessions.ts";
import { deleteExpiredSignIns } from "../repositories/deleteExpiredSignIns.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";
import { useTelemetry } from "../../../clients/useTelemetry.ts";

/**
 * Starts this replica's worker that deletes sessions and sign-ins of every
 * tenant and of the operators once they have been expired for
 * `durations.sessionRetention`, then waits `durations.sessionPurge`. Every
 * replica runs one; deleting the same row twice does no harm. Creates the
 * counter of the refused sign-ins, so its metric exists from the start.
 *
 * @param context - The work context whose logger the worker reports to.
 * @returns The running worker, to be stopped on shutdown.
 */
export function startSessionPurgeWorker(context: IWorkContext): IBackgroundWorker {
  useSignInRefusals();
  return startPollingWorker({
    runRound: async () => {
      await purgeExpired();
      return "idle";
    },
    intervalMs: usePlatformConfig().durations.sessionPurge,
    logger: context.logger,
    name: "sessionPurge",
    telemetry: useTelemetry(),
  });
}

/** One transaction for all partitions, so a round takes no longer with more tenants. */
async function purgeExpired(): Promise<void> {
  const expiredBefore = new Date(Date.now() - usePlatformConfig().durations.sessionRetention);
  await withSessionPurgeTransaction(async (database) => {
    await deleteExpiredSessions(database, { expiredBefore });
    await deleteExpiredSignIns(database, { expiredBefore });
  });
}
