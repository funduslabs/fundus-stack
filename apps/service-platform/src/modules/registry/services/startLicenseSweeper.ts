import { setTimeout as sleep } from "node:timers/promises";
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
  const controller = new AbortController();
  const loop = runLoop(context, controller.signal);
  return {
    stop: async () => {
      controller.abort();
      await loop;
    },
  };
}

/** The loop of the sweeper; ends when the signal aborts. */
async function runLoop(context: ApplicationContext, signal: AbortSignal): Promise<void> {
  while (!signal.aborted) {
    const swept = await runRound(context).catch((error: unknown) => {
      context.logger.warn("license sweep failed", {
        reason: error instanceof Error ? error.message : String(error),
      });
      return 0;
    });
    if (swept === ROUND_SIZE) continue;
    await sleep(context.config.durations.licenseSweep, undefined, { signal }).catch(() => {});
  }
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
