import { startPollingWorker } from "@funduslabs/events-server";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import { operatorPartition } from "../../../shared/operatorPartition.ts";
import type { BackgroundWorker } from "../../../shared/startup/interfaces/BackgroundWorker.ts";
import { listTenantIds } from "../../tenancy/index.ts";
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
    runRound: async () => {
      await purgeExpired(context);
      return "idle";
    },
    intervalMs: context.config.durations.sessionPurge,
    logger: context.logger,
    failureMessage: "purging expired sessions and sign-ins failed",
  });
}

/** One transaction per partition, as row-level security admits no more. */
async function purgeExpired(context: ApplicationContext): Promise<void> {
  const expiredBefore = new Date(Date.now() - context.config.durations.sessionRetention);
  for (const tenantId of [operatorPartition, ...(await listTenantIds(context))]) {
    await withTenantTransaction(context, {
      tenantId,
      work: async (transaction) => {
        await deleteExpiredSessions(transaction, { expiredBefore });
        await deleteExpiredSignIns(transaction, { expiredBefore });
      },
    });
  }
}
