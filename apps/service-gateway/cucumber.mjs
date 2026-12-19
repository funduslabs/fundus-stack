/**
 * @file Cucumber configuration. The suite is small and every scenario uses
 * the one gateway of the run, so it runs in one worker. `FEATURES`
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
