import { ok } from "node:assert/strict";
import { After, Before, Then } from "@cucumber/cucumber";
import { readApiOperations } from "../../apiCoverage/readApiOperations.ts";
import type { ExchangeWorld } from "../../interfaces/ExchangeWorld.ts";
import { appendContractRecord } from "../appendContractRecord.ts";
import { contractStateOf } from "../contractStateOf.ts";
import { databaseNow } from "../events/databaseNow.ts";
import { outboxEventChecksOf } from "../events/outboxEventChecksOf.ts";
import { readOutboxEventTypes } from "../events/readOutboxEventTypes.ts";
import type { ContractStepsInput } from "../interfaces/ContractStepsInput.ts";

/** Methods that do not change state. */
const SAFE_METHODS: ReadonlySet<string> = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * Registers the step of the events feature, that every operation that
 * changes state declares its events (`x-fundus-events`, an empty list for
 * one that changes no tenant state), and, with the `outbox` option, hooks
 * that record after every scenario whether each operation that answered
 * `2xx` and declares events wrote one of them to the outbox during the
 * scenario (ADR G-0011 §8.2), for `checkContractCoverage`.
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

  Before(async function (this: ExchangeWorld) {
    contractStateOf(this).startedAt = await databaseNow(outbox(this).url);
  });

  After(async function (this: ExchangeWorld) {
    const { startedAt } = contractStateOf(this);
    if (startedAt === undefined) return;
    await Promise.allSettled(this.backgroundRequests);
    const exchanges = [...this.exchanges];
    if (!exchanges.some((exchange) => (exchange.operation?.events?.length ?? 0) > 0)) return;
    const written = await readOutboxEventTypes(outbox(this), startedAt);
    for (const check of outboxEventChecksOf(exchanges, written)) {
      appendContractRecord({ coverageDirectory: options.coverageDirectory, kind: "events", record: check });
    }
  });
}
