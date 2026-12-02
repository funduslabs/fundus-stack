import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { apiCallsDirectoryOf } from "../apiCoverage/apiCallsDirectoryOf.ts";
import type { ApiOperation } from "../apiCoverage/interfaces/ApiOperation.ts";
import { readApiCalls } from "../apiCoverage/readApiCalls.ts";
import { readApiOperations } from "../apiCoverage/readApiOperations.ts";
import { computeContractCoverage } from "./computeContractCoverage.ts";
import type { ContractCoverageInput } from "./interfaces/ContractCoverageInput.ts";
import type { IsolationProbe } from "./interfaces/IsolationProbe.ts";
import type { OutboxEventCheck } from "./interfaces/OutboxEventCheck.ts";
import { readContractRecords } from "./readContractRecords.ts";

/**
 * The run-level part of the contract tests (ADR G-0011 §12), run after
 * Cucumber like the API coverage gate: every operation that addresses a
 * tenant's resource by path was probed from another tenant (the
 * two-tenant steps), and every operation that declares events and
 * answered `2xx` wrote a declared event to the outbox in at least one
 * scenario. Prints the report, writes `contract-coverage.json` to the
 * coverage folder and returns `true` when both hold.
 */
export function checkContractCoverage(input: ContractCoverageInput): boolean {
  let operations: readonly ApiOperation[];
  try {
    operations = readApiOperations(input.coverageDirectory);
  } catch (error) {
    console.error(`Contract coverage: FAILED. ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
  const coverage = computeContractCoverage(input, {
    operations,
    calls: readApiCalls(apiCallsDirectoryOf(input.coverageDirectory)),
    probes: readContractRecords<IsolationProbe>(input.coverageDirectory, "probes"),
    events: readContractRecords<OutboxEventCheck>(input.coverageDirectory, "events"),
  });
  const passed = coverage.unprobedOperations.length === 0 && coverage.operationsWithoutEvents.length === 0;
  console.log(
    [
      `Contract coverage: ${passed ? "passed" : "FAILED"}.`,
      `  Two-tenant probes: ${coverage.probedOperations.length} of ${coverage.probedOperations.length + coverage.unprobedOperations.length} tenant resource operations.`,
      ...coverage.unprobedOperations.map(
        (operationId) => `    not probed from another tenant: ${operationId}`,
      ),
      `  Outbox events: ${coverage.operationsWithEvents.length} of ${coverage.operationsWithEvents.length + coverage.operationsWithoutEvents.length} operations seen writing a declared event.`,
      ...coverage.operationsWithoutEvents.map(
        (operationId) => `    answered 2xx but no outbox check saw a declared event: ${operationId}`,
      ),
    ].join("\n"),
  );
  mkdirSync(input.coverageDirectory, { recursive: true });
  writeFileSync(
    join(input.coverageDirectory, "contract-coverage.json"),
    `${JSON.stringify(coverage, null, 2)}\n`,
  );
  return passed;
}
