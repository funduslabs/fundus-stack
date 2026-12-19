import { availableParallelism } from "node:os";

/** Most workers a run starts, however many cores there are. */
const MAX_WORKERS = 4;

/**
 * How many Cucumber workers a run starts: one per core, at most four, or
 * `CUCUMBER_PARALLEL`. `cucumber.mjs` starts them, and the run's shared
 * infrastructure has a receiver for each.
 */
export function workerCount(): number {
  const requested = Number.parseInt(process.env["CUCUMBER_PARALLEL"] ?? "", 10);
  return Number.isNaN(requested) ? Math.min(availableParallelism(), MAX_WORKERS) : requested;
}
