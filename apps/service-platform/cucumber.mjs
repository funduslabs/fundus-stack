/**
 * @file Cucumber configuration. Every worker starts its own environment
 * (containers and service process), which keeps about one CPU core busy,
 * so the run uses one worker per core, at most four. `CUCUMBER_PARALLEL`
 * overrides the number.
 */
import { availableParallelism } from "node:os";

/** Most workers a run starts, however many cores there are. */
const MAX_WORKERS = 4;

const requested = Number.parseInt(process.env.CUCUMBER_PARALLEL ?? "", 10);

export default {
  paths: [
    "features/**/*.feature",
    "node_modules/@fundusstack/testing/contract/authentication.feature",
    "node_modules/@fundusstack/testing/contract/dataIsolation.feature",
    "node_modules/@fundusstack/testing/contract/events.feature",
    "node_modules/@fundusstack/testing/contract/moduleBoundaries.feature",
    "node_modules/@fundusstack/testing/contract/system.feature",
  ],
  import: ["test/support/hooks.ts", "test/steps/**/*.ts"],
  format: ["progress"],
  strict: true,
  parallel: Number.isNaN(requested) ? Math.min(availableParallelism(), MAX_WORKERS) : requested,
};
