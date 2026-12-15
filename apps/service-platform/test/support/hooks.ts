/**
 * @file Cucumber hooks: one environment per Cucumber process (containers,
 * stubs, service), a fresh world per scenario, and the last exchanges and
 * the service log of a failed scenario printed to stderr (the progress
 * formatter does not show attachments), and whatever a scenario changed in
 * the shared environment undone after it.
 */
import { formatExchange } from "@fundusstack/testing";
import { readFileSync } from "node:fs";
import { After, AfterAll, Before, BeforeAll, setDefaultTimeout, Status } from "@cucumber/cucumber";
import { closeRealBrowser } from "./browser/realBrowser.ts";
import { cleanUpScenario } from "./cleanUpScenario.ts";
import { initializeWorld } from "./initializeWorld.ts";
import type { PlatformWorld } from "./interfaces/PlatformWorld.ts";
import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";
import { startEnvironment } from "./startEnvironment.ts";
import { stopEnvironment } from "./stopEnvironment.ts";

/** Default time limit of a step, in milliseconds. */
const STEP_TIMEOUT_MS = 20_000;

/** Time limit for starting the environment, including the first image pulls. */
const START_TIMEOUT_MS = 300_000;

/** Number of service log lines attached to a failed scenario. */
const LOG_LINES = 40;

setDefaultTimeout(STEP_TIMEOUT_MS);

/** The environment of this Cucumber process, set by `BeforeAll`. */
let environment: TestEnvironment | undefined;

BeforeAll({ timeout: START_TIMEOUT_MS }, async () => {
  environment = await startEnvironment();
});

Before(function (this: PlatformWorld) {
  if (environment === undefined) throw new Error("The test environment did not start.");
  environment.stubProduct.clear();
  environment.webhookReceiver.clear();
  environment.otlpCollector.clear();
  initializeWorld(this, environment);
});

After(function (this: PlatformWorld, { result }) {
  if (result?.status !== Status.FAILED || environment === undefined) return;
  const exchanges = this.exchanges.slice(-3).map(formatExchange);
  const log = [environment.platform, environment.service]
    .map((service) =>
      readFileSync(service.logFile, "utf8").trimEnd().split("\n").slice(-LOG_LINES).join("\n"),
    )
    .join("\n\n");
  console.error(
    ["", "Last exchanges:", ...exchanges, "", `Service log (last ${LOG_LINES} lines):`, log].join("\n\n"),
  );
});

After({ timeout: 30_000 }, async function (this: PlatformWorld) {
  await cleanUpScenario(this);
});

AfterAll({ timeout: 60_000 }, async () => {
  await closeRealBrowser();
  if (environment !== undefined) await stopEnvironment(environment);
});
