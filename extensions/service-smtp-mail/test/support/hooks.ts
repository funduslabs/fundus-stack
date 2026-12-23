/**
 * @file Cucumber hooks: a fresh world per scenario, the chaos of Mailpit `chaos` switched off after every
 * scenario, the last exchanges and the log of the service of a failed scenario printed to stderr, and every
 * container stopped after the run.
 */
import { readFileSync } from "node:fs";
import { After, AfterAll, Before, setDefaultTimeout, Status } from "@cucumber/cucumber";
import { stopEnvironment } from "./environment.ts";
import type { IMailWorld } from "./interfaces/IMailWorld.ts";
import { setChaos } from "./setChaos.ts";

/** Default time limit of a step, in milliseconds: the first step of a configuration starts its containers. */
const STEP_TIMEOUT_MS = 120_000;

/** Number of log lines of the service printed for a failed scenario. */
const LOG_LINES = 30;

setDefaultTimeout(STEP_TIMEOUT_MS);

Before(function (this: IMailWorld) {
  this.exchanges = [];
});

After(async function (this: IMailWorld, { result, pickle }) {
  if (pickle.tags.some((tag) => tag.name === "@chaos")) await setChaos({});
  if (result?.status !== Status.FAILED) return;
  const exchanges = this.exchanges
    .slice(-3)
    .map((exchange) => `${exchange.request} → ${exchange.status} ${JSON.stringify(exchange.body)}`);
  const log =
    this.service === undefined
      ? []
      : readFileSync(this.service.service.logFile, "utf8").trimEnd().split("\n").slice(-LOG_LINES);
  console.error(["", "Last exchanges:", ...exchanges, "", "Service log:", ...log].join("\n"));
});

AfterAll({ timeout: STEP_TIMEOUT_MS }, async () => {
  await stopEnvironment();
});
