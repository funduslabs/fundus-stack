/**
 * @file Cucumber configuration. Every worker starts its own environment
 * (containers and service process), which keeps about one CPU core busy,
 * so the run uses one worker per core, at most four. `CUCUMBER_PARALLEL`
 * overrides the number. `FEATURES` (comma-separated paths or globs) runs only
 * these features.
 */
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";

/** Most workers a run starts, however many cores there are. */
const MAX_WORKERS = 4;

/** The contract features of `@fundusstack/testing` that apply to the platform. */
const CONTRACT_FEATURES = ["authentication", "dataIsolation", "events", "moduleBoundaries", "system"];

const requested = Number.parseInt(process.env.CUCUMBER_PARALLEL ?? "", 10);

/** The features of `FEATURES`; they replace the whole suite, a path given to `cucumber-js` would only add to it. */
const selected = (process.env.FEATURES ?? "")
  .split(",")
  .map((path) => path.trim())
  .filter((path) => path !== "");

const allFeatures = [
  "features/**/*.feature",
  ...CONTRACT_FEATURES.map((name) =>
    fileURLToPath(import.meta.resolve(`@fundusstack/testing/contract/${name}.feature`)),
  ),
];

export default {
  paths: selected.length > 0 ? selected : allFeatures,
  import: ["test/support/hooks.ts", "test/steps/**/*.ts"],
  format: ["progress"],
  strict: true,
  parallel: Number.isNaN(requested) ? Math.min(availableParallelism(), MAX_WORKERS) : requested,
};
