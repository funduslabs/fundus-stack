import { ok } from "node:assert/strict";
import { Then } from "@cucumber/cucumber";
import { readApiOperations } from "./readApiOperations.ts";
import type { IExchangeWorld } from "../interfaces/IExchangeWorld.ts";
import type { IContractSteps } from "../interfaces/IContractSteps.ts";

/** Methods that do not change state. */
const SAFE_METHODS: readonly string[] = ["GET", "HEAD", "OPTIONS"] as const;

/**
 * Registers the step of the events feature, that every operation that
 * changes state declares its events (`x-fundus-events`, an empty list for
 * one that changes no tenant state). That a scenario shows each declared
 * event is checked from the feature files (`findScenarioTagProblems`).
 *
 * @param options - The service's settings; `coverageDirectory` holds the OpenAPI document of the run.
 */
export function defineEventSteps(options: IContractSteps): void {
  Then("every operation that changes state declares the events it writes", function (this: IExchangeWorld) {
    const operations = readApiOperations(options.coverageDirectory);
    if (!operations.isOk) throw new Error(operations.error.detail);
    const undeclared = operations.value
      .filter((operation) => !SAFE_METHODS.includes(operation.method) && operation.events === undefined)
      .map((operation) => `${operation.operationId} (${operation.method} ${operation.path})`);
    ok(undeclared.length === 0, `Operations without x-fundus-events:\n  ${undeclared.join("\n  ")}`);
  });
}
