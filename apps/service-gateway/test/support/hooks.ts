/**
 * @file Cucumber hooks: one environment per run (`startEnvironment`), a
 * fresh world per scenario with the stub platform's records of earlier
 * scenarios cleared, and the last exchanges and the gateway's log of a
 * failed scenario printed to stderr (the progress formatter does not show
 * attachments).
 */
import { formatExchange } from "@fundusstack/testing-sdk/steps";
import { readFileSync } from "node:fs";
import { After, AfterAll, Before, BeforeAll, setDefaultTimeout, Status } from "@cucumber/cucumber";
import { initializeWorld } from "./initializeWorld.ts";
import type { GatewayWorld } from "./interfaces/GatewayWorld.ts";
import type { TestEnvironment } from "./interfaces/TestEnvironment.ts";
import { startEnvironment } from "./startEnvironment.ts";

/** Default time limit of a step, in milliseconds. */
const STEP_TIMEOUT_MS = 20_000;

/** Time limit for starting the environment, including the first image pulls. */
const START_TIMEOUT_MS = 300_000;

/** Number of gateway log lines printed for a failed scenario. */
const LOG_LINES = 40;

setDefaultTimeout(STEP_TIMEOUT_MS);

/** The environment of the run, set by `BeforeAll`. */
let environment: TestEnvironment | undefined;

BeforeAll({ timeout: START_TIMEOUT_MS }, async () => {
  environment = await startEnvironment();
});

Before(async function (this: GatewayWorld) {
  if (environment === undefined) throw new Error("The test environment did not start.");
  await environment.stubPlatform.settle();
  environment.stubPlatform.clear();
  initializeWorld(this, environment);
});

After(function (this: GatewayWorld, { result }) {
  if (result?.status !== Status.FAILED || environment === undefined) return;
  const exchanges = this.exchanges.slice(-3).map(formatExchange);
  const log = readFileSync(environment.gateway.logFile, "utf8").trimEnd().split("\n").slice(-LOG_LINES);
  console.error(
    ["", "Last exchanges:", ...exchanges, "", `Gateway log (last ${LOG_LINES} lines):`, log.join("\n")].join(
      "\n\n",
    ),
  );
});

AfterAll({ timeout: START_TIMEOUT_MS }, async () => {
  await environment?.stop();
});
