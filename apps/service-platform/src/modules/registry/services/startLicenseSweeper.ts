import { startPollingWorker } from "@fundusstack/events-server";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { BackgroundWorker } from "../../../shared/startup/interfaces/BackgroundWorker.ts";
import { findDueLicenses } from "../repositories/findDueLicenses.ts";
import { sweepLicense } from "./sweepLicense.ts";

/** Licenses one round of the sweeper takes. */
const ROUND_SIZE = 50;

/**
 * Starts this replica's license sweeper: finds licenses whose trial or
 * term ended or whose data retention passed (`findDueLicenses`), brings
 * each up to date (`sweepLicense`) until none is due, then waits
 * `durations.licenseSweep`. Every replica runs one; the row lock of each
 * license keeps two from changing it twice.
 */
export function startLicenseSweeper(context: ApplicationContext): BackgroundWorker {
  return startPollingWorker({
    runRound: async () => ((await runRound(context)) === ROUND_SIZE ? "more" : "idle"),
    intervalMs: context.config.durations.licenseSweep,
    logger: context.logger,
    failureMessage: "license sweep failed",
  });
}

/** Sweeps one round of due licenses one after another; returns how many it found. */
async function runRound(context: ApplicationContext): Promise<number> {
  const due = await findDueLicenses(context, { limit: ROUND_SIZE });
  for (const license of due) {
    await sweepLicense(context, license).catch((error: unknown) => {
      context.logger.warn("license sweep of one license failed", {
        licenseId: license.id,
        reason: error instanceof Error ? error.message : String(error),
      });
    });
  }
  return due.length;
}
