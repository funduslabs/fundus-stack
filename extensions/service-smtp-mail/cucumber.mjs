/**
 * @file Cucumber configuration of the service tests (`pnpm test:features`). The scenarios share the containers of
 * one run (Mailpit and the configurations of the service), so they run in one worker. `FEATURES`
 * (comma-separated paths or globs) runs only these features.
 */

/** The features of `FEATURES`; they replace the whole suite, a path given to `cucumber-js` would only add to it. */
const selected = (process.env.FEATURES ?? "")
  .split(",")
  .map((path) => path.trim())
  .filter((path) => path !== "");

export default {
  paths: selected.length > 0 ? selected : ["features/**/*.feature"],
  import: ["test/support/hooks.ts", "test/steps/**/*.ts"],
  format: ["progress"],
  strict: true,
};
