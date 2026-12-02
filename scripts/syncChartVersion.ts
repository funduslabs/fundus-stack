/**
 * @file Runs after `changeset version` (ADR 0018). The chart
 * fundus-platform is released with the image of the same version, so its
 * `version` and `appVersion` follow the version of service-platform.
 * `--check` only reports a mismatch (CI).
 */
import { readFileSync, writeFileSync } from "node:fs";

const CHART = "deploy/charts/fundus-platform/Chart.yaml";
const PLATFORM = "apps/service-platform/package.json";

const { version } = JSON.parse(readFileSync(PLATFORM, "utf8")) as { readonly version: string };
const chart = readFileSync(CHART, "utf8");
const synced = chart
  .replace(/^version: .*$/mu, `version: ${version}`)
  .replace(/^appVersion: .*$/mu, `appVersion: "${version}"`);

if (synced === chart) {
  console.log(`${CHART} is at ${version}.`);
} else if (process.argv.includes("--check")) {
  console.error(`${CHART} is not at ${version}; run node scripts/syncChartVersion.ts.`);
  process.exitCode = 1;
} else {
  writeFileSync(CHART, synced);
  console.log(`Set ${CHART} to ${version}.`);
}
