/**
 * @file Cucumber configuration of the database tests (`pnpm test:database`, policy 06 § 6.6): the features of
 * `test/database/` and the contract feature `dataIsolation` of `@fundusstack/testing-sdk`. They start the platform as
 * the service tests do and may read and write its data stores, so they register the steps of `test/database/steps/`
 * on top of the service tests' steps. `FEATURES` (comma-separated paths or globs) runs only these features.
 */
import { fileURLToPath } from "node:url";
import { workerCount } from "./test/support/workerCount.ts";

/** The contract features of `@fundusstack/testing-sdk` that are database tests and apply to the platform. */
const CONTRACT_FEATURES = ["dataIsolation"];

/** The features of `FEATURES`; they replace the whole suite. */
const selected = (process.env.FEATURES ?? "")
  .split(",")
  .map((path) => path.trim())
  .filter((path) => path !== "");

const allFeatures = [
  "test/database/**/*.feature",
  ...CONTRACT_FEATURES.map((name) =>
    fileURLToPath(import.meta.resolve(`@fundusstack/testing-sdk/contract/${name}.feature`)),
  ),
];

export default {
  paths: selected.length > 0 ? selected : allFeatures,
  import: ["test/support/hooks.ts", "test/steps/**/*.ts", "test/database/steps/**/*.ts"],
  format: ["progress"],
  strict: true,
  parallel: workerCount(),
};
