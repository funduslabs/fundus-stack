import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { apiCallsDirectoryOf } from "./apiCallsDirectoryOf.ts";
import { readApiCalls } from "./readApiCalls.ts";
import { readApiOperations } from "./readApiOperations.ts";
import { computeContractCoverage } from "./computeContractCoverage.ts";
import type { ICoverageGate } from "../interfaces/ICoverageGate.ts";
import type { ICheckContractCoverageArgs } from "../interfaces/ICheckContractCoverageArgs.ts";
import type { IIsolationProbe } from "../interfaces/IIsolationProbe.ts";
import type { IOutboxEventCheck } from "../interfaces/IOutboxEventCheck.ts";
import { readContractRecords } from "./readContractRecords.ts";

/**
 * The run-level part of the contract tests (ADR G-0011 §12), run after
 * Cucumber like the API coverage gate: every operation that addresses a
 * tenant's resource by path was probed from another tenant (the
 * two-tenant steps), and every operation that declares events and
 * answered `2xx` wrote a declared event to the outbox in at least one
 * scenario. Writes `contract-coverage.json` to the coverage folder; the
 * gate passed when both hold.
 *
 * @param input - The coverage folder and which operations address a tenant's resource.
 * @returns Whether the gate passed, and the report for the caller to print.
 */
export function checkContractCoverage(input: ICheckContractCoverageArgs): ICoverageGate {
  const operations = readApiOperations(input.coverageDirectory);
  if (!operations.isOk) {
    return { hasPassed: false, report: `Contract coverage: FAILED. ${operations.error.detail}` };
  }
  const coverage = computeContractCoverage(input, {
    operations: operations.value,
    calls: readApiCalls(apiCallsDirectoryOf(input.coverageDirectory)),
    probes: readContractRecords<IIsolationProbe>(input.coverageDirectory, "probes"),
    events: readContractRecords<IOutboxEventCheck>(input.coverageDirectory, "events"),
  });
  const passed = coverage.unprobedOperations.length === 0 && coverage.operationsWithoutEvents.length === 0;
  const report = [
    `Contract coverage: ${passed ? "passed" : "FAILED"}.`,
    `  Two-tenant probes: ${coverage.probedOperations.length} of ${coverage.probedOperations.length + coverage.unprobedOperations.length} tenant resource operations.`,
    ...coverage.unprobedOperations.map((operationId) => `    not probed from another tenant: ${operationId}`),
    `  Outbox events: ${coverage.operationsWithEvents.length} of ${coverage.operationsWithEvents.length + coverage.operationsWithoutEvents.length} operations seen writing a declared event.`,
    ...coverage.operationsWithoutEvents.map(
      (operationId) => `    answered 2xx but no outbox check saw a declared event: ${operationId}`,
    ),
  ].join("\n");
  mkdirSync(input.coverageDirectory, { recursive: true });
  writeFileSync(
    join(input.coverageDirectory, "contract-coverage.json"),
    `${JSON.stringify(coverage, null, 2)}\n`,
  );
  return { hasPassed: passed, report };
}
