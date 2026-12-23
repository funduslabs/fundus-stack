/**
 * @file Runs after `changeset version`. Every chart is released with the
 * image of the same version, so the `version` and `appVersion` of the chart
 * of a deployable (`apps/<name>`) or an extension (`extensions/<name>`)
 * follow its version, the platform chart
 * fundus-platform follows service-platform, its dependencies follow their
 * charts, and the host page of service-platform follows app-platform.
 * `--check` only reports a mismatch (CI).
 */
import { readFileSync, writeFileSync } from "node:fs";

/** The version of the deployable in `apps/<name>`, or of the extension in `extensions/<name>`. */
function versionOf(name: string, folder = "apps"): string {
  const { version } = JSON.parse(readFileSync(`${folder}/${name}/package.json`, "utf8")) as {
    readonly version: string;
  };
  return version;
}

const versions = {
  "service-platform": versionOf("service-platform"),
  "service-gateway": versionOf("service-gateway"),
  "app-platform": versionOf("app-platform"),
  "service-smtp-mail": versionOf("service-smtp-mail", "extensions"),
};

/** Sets `version` and `appVersion` of a Chart.yaml. */
function chartAt(chart: string, version: string): string {
  return chart
    .replace(/^version: .*$/mu, `version: ${version}`)
    .replace(/^appVersion: .*$/mu, `appVersion: "${version}"`);
}

/** Sets the `version` of every dependency that names a chart of this repository. */
function dependenciesAt(chart: string): string {
  return chart.replace(
    /^(\s+- name: )(service-platform|service-gateway|app-platform|service-smtp-mail)\n(\s+version: ).*$/gmu,
    (_match, item: string, name: keyof typeof versions, field: string) =>
      `${item}${name}\n${field}${versions[name]}`,
  );
}

const files: ReadonlyArray<readonly [string, (content: string) => string]> = [
  ["deploy/charts/service-platform/Chart.yaml", (chart) => chartAt(chart, versions["service-platform"])],
  ["deploy/charts/service-gateway/Chart.yaml", (chart) => chartAt(chart, versions["service-gateway"])],
  ["deploy/charts/app-platform/Chart.yaml", (chart) => chartAt(chart, versions["app-platform"])],
  ["deploy/charts/service-smtp-mail/Chart.yaml", (chart) => chartAt(chart, versions["service-smtp-mail"])],
  [
    "deploy/charts/fundus-platform/Chart.yaml",
    (chart) => dependenciesAt(chartAt(chart, versions["service-platform"])),
  ],
];

for (const [file, sync] of files) {
  const content = readFileSync(file, "utf8");
  const synced = sync(content);
  if (synced === content) {
    console.log(`${file} is in sync.`);
  } else if (process.argv.includes("--check")) {
    console.error(
      `${file} does not follow the versions of the deployables; run node scripts/syncChartVersion.ts.`,
    );
    process.exitCode = 1;
  } else {
    writeFileSync(file, synced);
    console.log(`Synced ${file}.`);
  }
}
