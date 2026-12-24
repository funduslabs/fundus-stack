/**
 * @file Cucumber hooks: one environment per Cucumber process (containers,
 * stubs, service), a fresh world per scenario, and the last exchanges and
 * the logs of the services and its replicas of a failed scenario printed
 * to stderr (the progress formatter does not show attachments), and
 * whatever a scenario changed in the shared environment undone after it.
 * At most one scenario tagged `@replica` runs at a time: the workers share
 * the memory of one machine, and replicas that several workers start at
 * once are its highest peaks. A scenario tagged `@exclusive` runs alone.
 */
import { formatExchange } from "@fundusstack/testing";
import { readFileSync } from "node:fs";
import {
  After,
  AfterAll,
  Before,
  BeforeAll,
  setDefaultTimeout,
  setParallelCanAssign,
  Status,
} from "@cucumber/cucumber";
import { closeRealBrowser } from "./browser/realBrowser.ts";
import { cleanUpScenario } from "./cleanUpScenario.ts";
import { initializeWorld } from "./initializeWorld.ts";
import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";
import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";
import { EXCLUSIVE_TAG } from "./exclusiveTag.ts";
import { REPLICA_TAG } from "./replicaTag.ts";
import { startEnvironment } from "./startEnvironment.ts";
import { stopEnvironment } from "./stopEnvironment.ts";

/** Default time limit of a step, in milliseconds. */
const STEP_TIMEOUT_MS = 20_000;

/** Time limit for starting the environment, including the first image pulls. */
const START_TIMEOUT_MS = 300_000;

/** Number of service log lines attached to a failed scenario. */
const LOG_LINES = 40;

setDefaultTimeout(STEP_TIMEOUT_MS);

/** Whether a scenario starts replicas of its own. */
const startsReplicas = (pickle: { readonly tags: readonly { readonly name: string }[] }): boolean =>
  pickle.tags.some((tag) => tag.name === REPLICA_TAG);

/** Whether a scenario pauses a data store the workers share, so it runs alone. */
const isExclusive = (pickle: { readonly tags: readonly { readonly name: string }[] }): boolean =>
  pickle.tags.some((tag) => tag.name === EXCLUSIVE_TAG);

setParallelCanAssign(
  (pickle, running) =>
    !running.some(isExclusive) &&
    (!isExclusive(pickle) || running.length === 0) &&
    (!startsReplicas(pickle) || !running.some(startsReplicas)),
);

/** The nested connections reported before, by the files of the service on their stacks. */
const reported = new Set<string>();

/** Prints every nested connection of the logs that was not reported yet. */
function reportNestedConnections(logFiles: readonly string[]): void {
  for (const logFile of logFiles) {
    for (const line of readFileSync(logFile, "utf8").split("\n")) {
      const start = line.indexOf('{"NESTED_CONNECTION"');
      if (start === -1 || reported.has(line)) continue;
      reported.add(line);
      console.error(`NESTED ${line.slice(start)}`);
    }
  }
}

/** The environment of this Cucumber process, set by `BeforeAll`. */
let environment: TestEnvironment | undefined;

BeforeAll({ timeout: START_TIMEOUT_MS }, async () => {
  environment = await startEnvironment();
});

Before(async function (this: PlatformWorld, { pickle }) {
  if (environment === undefined) throw new Error("The test environment did not start.");
  await environment.stubProduct.clear();
  environment.otlpCollector.clear();
  initializeWorld(
    this,
    environment,
    pickle.tags.map((tag) => tag.name),
  );
});

After(function (this: PlatformWorld, { result }) {
  if (result?.status !== Status.FAILED || environment === undefined) return;
  const exchanges = this.exchanges.slice(-3).map(formatExchange);
  const log = [environment.platform, environment.service, ...this.replicas]
    .map((service) =>
      readFileSync(service.logFile, "utf8").trimEnd().split("\n").slice(-LOG_LINES).join("\n"),
    )
    .join("\n\n");
  console.error(
    ["", "Last exchanges:", ...exchanges, "", `Service logs (last ${LOG_LINES} lines each):`, log].join(
      "\n\n",
    ),
  );
});

After({ timeout: 30_000 }, async function (this: PlatformWorld) {
  if (environment !== undefined) {
    reportNestedConnections([environment.platform.logFile, ...this.replicas.map(({ logFile }) => logFile)]);
  }
  await cleanUpScenario(this);
});

AfterAll({ timeout: 60_000 }, async () => {
  await closeRealBrowser();
  if (environment !== undefined) await stopEnvironment(environment);
});
