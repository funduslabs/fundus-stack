/**
 * @file `Then` steps on the metrics of the mail queue, which follow the
 * worker of the platform: a counter over every platform of the scenario that
 * soon grows, a gauge of the shared platform that soon reaches a value,
 * and the log entry of a mail that left the queue unsent.
 */
import { waitUntil } from "@fundusstack/testing-sdk/steps";
import { ok, strictEqual } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import type { PlatformWorld } from "../../support/interfaces/PlatformWorld.ts";
import { readLogEntries } from "../../support/readLogEntries.ts";
import { readInstallationMetric } from "../../support/telemetry/readInstallationMetric.ts";
import { readPrometheusMetric } from "../../support/telemetry/readPrometheusMetric.ts";

/** How long the worker may take to count a mail or to change the queue. */
const METRIC_TIMEOUT_MS = 15_000;

/** The baseline the scenario remembered. */
function baselineOf(world: PlatformWorld, valueName: string): number {
  const before = Number(world.values.get(valueName));
  ok(!Number.isNaN(before), `No baseline "${valueName}" was remembered.`);
  return before;
}

/** Waits until the installation's counter reaches the baseline plus the growth and returns its value. */
async function awaitGrowth(
  world: PlatformWorld,
  input: { readonly name: string; readonly labelList: string; readonly target: number },
): Promise<number> {
  const read = (): Promise<number> => readInstallationMetric(world, input.name, input.labelList);
  await waitUntil(async () => ((await read()) >= input.target ? true : undefined), {
    timeoutMs: METRIC_TIMEOUT_MS,
    description: `${input.name}{${input.labelList}} to reach ${input.target}`,
  });
  return read();
}

Then(
  "the installation's Prometheus metric {string} with the labels {string} soon grows by {int} since {string}",
  { timeout: 30_000 },
  async function (this: PlatformWorld, name: string, labelList: string, growth: number, valueName: string) {
    const before = baselineOf(this, valueName);
    const after = await awaitGrowth(this, { name, labelList, target: before + growth });
    strictEqual(after - before, growth, `${name}{${labelList}} went from ${before} to ${after}.`);
  },
);

Then(
  "the installation's Prometheus metric {string} with the labels {string} soon grows by at least {int} since {string}",
  { timeout: 30_000 },
  async function (this: PlatformWorld, name: string, labelList: string, growth: number, valueName: string) {
    await awaitGrowth(this, { name, labelList, target: baselineOf(this, valueName) + growth });
  },
);

Then(
  "the Prometheus metric {string} with the labels {string} soon is at least {float}",
  { timeout: 30_000 },
  async function (this: PlatformWorld, name: string, labelList: string, least: number) {
    const url = this.environment.metricsUrl;
    await waitUntil(
      async () => ((await readPrometheusMetric(url, name, labelList)) >= least ? true : undefined),
      {
        timeoutMs: METRIC_TIMEOUT_MS,
        description: `${name}{${labelList}} to reach ${least}`,
      },
    );
  },
);

Then(
  "the Prometheus metric {string} with the labels {string} soon is {int}",
  { timeout: 30_000 },
  async function (this: PlatformWorld, name: string, labelList: string, expected: number) {
    const url = this.environment.metricsUrl;
    await waitUntil(
      async () => ((await readPrometheusMetric(url, name, labelList)) === expected ? true : undefined),
      { timeoutMs: METRIC_TIMEOUT_MS, description: `${name}{${labelList}} to be ${expected}` },
    );
  },
);

Then(
  "a platform logs {string} at the level {string} with the id of the mail {string} and the kind {string}",
  { timeout: 30_000 },
  async function (this: PlatformWorld, msg: string, level: string, mailIdName: string, kind: string) {
    const mailId = this.values.get(mailIdName);
    ok(mailId !== undefined, `No mail "${mailIdName}" was remembered.`);
    const logFiles = [this.environment.platform.logFile, ...this.replicas.map((replica) => replica.logFile)];
    const entry = await waitUntil(
      () =>
        logFiles
          .flatMap((logFile) => readLogEntries(logFile))
          .find((candidate) => candidate["msg"] === msg && candidate["mailId"] === mailId),
      { timeoutMs: METRIC_TIMEOUT_MS, description: `a platform to log "${msg}" for the mail ${mailId}` },
    );
    strictEqual(entry["level"], level);
    strictEqual(entry["kind"], kind);
    ok(!JSON.stringify(entry).includes("@"), "The entry holds an address.");
  },
);
