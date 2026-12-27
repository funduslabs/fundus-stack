/**
 * @file Runs after `changeset version`. Everything in the repository has one version (01 Technology stack § 1.2 (6)):
 * Changesets sets it in every package.json (the `fixed` group of `.changeset/config.json`), and this script sets it as
 * `version` and `appVersion` of every chart and as the `version` of every dependency on a chart of this repository.
 * `--check` only reports what does not have the version (CI).
 */
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { readVersion } from "./version.ts";

const WORKSPACE_DIRECTORIES = ["apps", "extensions", "packages", "tooling"];
const CHARTS = "deploy/charts";

const isCheck = process.argv.includes("--check");
const version = readVersion();

/** The files named `name` in the folders of `directory`. */
function filesIn(directory: string, name: string): string[] {
  return readdirSync(directory)
    .map((folder) => `${directory}/${folder}/${name}`)
    .filter((path) => existsSync(path));
}

for (const file of WORKSPACE_DIRECTORIES.flatMap((directory) => filesIn(directory, "package.json"))) {
  const manifest = JSON.parse(readFileSync(file, "utf8")) as { readonly version?: string };
  if (manifest.version === version) continue;
  console.error(
    `${file} has the version ${manifest.version}, not ${version} like the rest of the repository.`,
  );
  process.exitCode = 1;
}

const charts = readdirSync(CHARTS).join("|");
/** A dependency on a chart of this repository, up to its version. */
const dependency = new RegExp(`^(\\s+- name: (?:${charts})\\n\\s+version: ).*$`, "gmu");

for (const file of filesIn(CHARTS, "Chart.yaml")) {
  const content = readFileSync(file, "utf8");
  const synced = content
    .replace(/^version: .*$/mu, `version: ${version}`)
    .replace(/^appVersion: .*$/mu, `appVersion: "${version}"`)
    .replace(dependency, `$1${version}`);
  if (synced === content) {
    console.log(`${file} is in sync.`);
  } else if (isCheck) {
    console.error(`${file} does not have the version ${version}; run node scripts/syncChartVersion.ts.`);
    process.exitCode = 1;
  } else {
    writeFileSync(file, synced);
    console.log(`Synced ${file}.`);
  }
}
