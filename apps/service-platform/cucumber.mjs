/**
 * @file Cucumber configuration. Every worker starts its own platform and
 * gateway next to the infrastructure the run shares, which keeps about one
 * CPU core busy, so the run uses one worker per core, at most four
 * (`workerCount`). `CUCUMBER_PARALLEL` overrides the number. `FEATURES` (comma-separated paths or globs) runs only
 * these features. `CUCUMBER_SHARD` (`<part>/<parts>`) runs only one part of the scenarios, as each machine does in
 * CI. The database tests (`test/database/`, policy 06 § 6.6) have
 * their own configuration, `cucumber.database.mjs`.
 */
import { fileURLToPath } from "node:url";
import { workerCount } from "./test/support/workerCount.ts";

/** The contract features of `@fundusstack/testing-sdk` that apply to the platform. */
const CONTRACT_FEATURES = ["authentication", "events", "system"];

/** The features of `FEATURES`; they replace the whole suite, a path given to `cucumber-js` would only add to it. */
const selected = (process.env.FEATURES ?? "")
  .split(",")
  .map((path) => path.trim())
  .filter((path) => path !== "");

const allFeatures = [
  "features/**/*.feature",
  ...CONTRACT_FEATURES.map((name) =>
    fileURLToPath(import.meta.resolve(`@fundusstack/testing-sdk/contract/${name}.feature`)),
  ),
];

export default {
  paths: selected.length > 0 ? selected : allFeatures,
  import: ["test/support/hooks.ts", "test/steps/**/*.ts"],
  format: ["progress"],
  strict: true,
  parallel: workerCount(),
  ...(process.env.CUCUMBER_SHARD ? { shard: process.env.CUCUMBER_SHARD } : {}),
};
