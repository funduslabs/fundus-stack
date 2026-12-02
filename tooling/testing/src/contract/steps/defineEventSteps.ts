import { ok } from "node:assert/strict";
import { AfterAll, AfterStep, BeforeStep, Then } from "@cucumber/cucumber";
import { readApiOperations } from "../../apiCoverage/readApiOperations.ts";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { appendContractRecord } from "../appendContractRecord.ts";
import { contractStateOf } from "../contractStateOf.ts";
import { closeOutboxConnections } from "../events/closeOutboxConnections.ts";
import { databaseNow } from "../events/databaseNow.ts";
import { outboxConnectionOf } from "../events/outboxConnectionOf.ts";
import { outboxEventChecksOf } from "../events/outboxEventChecksOf.ts";
import { readOutboxEventTypes } from "../events/readOutboxEventTypes.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";

/** Methods that do not change state. */
const SAFE_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Registers the step of the events feature, that every operation that
 * changes state declares its events (`x-fundus-events`, an empty list for
 * one that changes no tenant state), and, with the `outbox` option, hooks
 * that record after every step whether each operation the step called
 * that answered `2xx` and declares events wrote one of them to the outbox
 * while the step ran (ADR G-0011 §8.2), for `checkContractCoverage`.
 * Steps send one request or a few, so an event is credited only to the
 * requests of its own step.
 */
export function defineEventSteps(options: ContractStepsInput): void {
  Then("every operation that changes state declares the events it writes", function (this: ExchangeWorld) {
    const undeclared = readApiOperations(options.coverageDirectory)
      .filter((operation) => !SAFE_METHODS.has(operation.method) && operation.events === undefined)
      .map((operation) => `${operation.operationId} (${operation.method} ${operation.path})`);
    ok(undeclared.length === 0, `Operations without x-fundus-events:\n  ${undeclared.join("\n  ")}`);
  });

  const { outbox } = options;
  if (outbox === undefined) return;

  BeforeStep(async function (this: ExchangeWorld) {
    const state = contractStateOf(this);
    state.stepStartedAt = await databaseNow(outboxConnectionOf(outbox(this).url));
    state.stepExchangeCount = this.exchanges.length;
  });

  AfterStep(async function (this: ExchangeWorld) {
    const { stepStartedAt, stepExchangeCount } = contractStateOf(this);
    if (stepStartedAt === undefined || stepExchangeCount === undefined) return;
    const exchanges = this.exchanges.slice(stepExchangeCount);
    if (!exchanges.some((exchange) => (exchange.operation?.events?.length ?? 0) > 0)) return;
    const { url, table } = outbox(this);
    const written = await readOutboxEventTypes(outboxConnectionOf(url), table, stepStartedAt);
    for (const check of outboxEventChecksOf(exchanges, written)) {
      appendContractRecord({ coverageDirectory: options.coverageDirectory, kind: "events", record: check });
    }
  });

  AfterAll(async function () {
    await closeOutboxConnections();
  });
}
