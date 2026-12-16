import { ok } from "node:assert/strict";
import { AfterStep, BeforeStep, type IWorld, Then } from "@cucumber/cucumber";
import { readApiOperations } from "../../apiCoverage/readApiOperations.ts";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { appendContractRecord } from "../appendContractRecord.ts";
import { contractStateOf } from "../contractStateOf.ts";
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
 * that declares events wrote one of them to the outbox while the step ran
 * (whatever its status: refusing a reused refresh token revokes tokens) (ADR G-0011 §8.2), for `checkContractCoverage`.
 * Steps send one request or a few, so an event is credited only to the
 * requests of its own step. Only such steps read the database, with a
 * time limit, so steps that stop PostgreSQL are not held up. When the read
 * fails, the step's events count as unseen and the reason is logged to
 * the scenario.
 */
export function defineEventSteps(options: ContractStepsInput): void {
  Then("every operation that changes state declares the events it writes", function (this: ExchangeWorld) {
    const operations = readApiOperations(options.coverageDirectory);
    if (!operations.isOk) throw new Error(operations.error.detail);
    const undeclared = operations.value
      .filter((operation) => !SAFE_METHODS.has(operation.method) && operation.events === undefined)
      .map((operation) => `${operation.operationId} (${operation.method} ${operation.path})`);
    ok(undeclared.length === 0, `Operations without x-fundus-events:\n  ${undeclared.join("\n  ")}`);
  });

  const { outbox } = options;
  if (outbox === undefined) return;

  BeforeStep(function (this: ExchangeWorld) {
    const state = contractStateOf(this);
    state.stepStartedAt = Date.now();
    state.stepExchangeCount = this.exchanges.length;
  });

  AfterStep(async function (this: ExchangeWorld & Pick<IWorld, "log">) {
    const { stepStartedAt, stepExchangeCount } = contractStateOf(this);
    if (stepStartedAt === undefined || stepExchangeCount === undefined) return;
    const exchanges = this.exchanges.slice(stepExchangeCount);
    const declaring = exchanges.filter(({ operation }) => (operation?.events?.length ?? 0) > 0);
    if (declaring.length === 0) return;
    const read = await readOutboxEventTypes({ outbox: outbox(this), since: stepStartedAt });
    if (!read.isOk) this.log(read.error.detail);
    const written = read.isOk ? read.value : new Set<string>();
    for (const check of outboxEventChecksOf(declaring, written)) {
      appendContractRecord({ coverageDirectory: options.coverageDirectory, kind: "events", record: check });
    }
  });
}
