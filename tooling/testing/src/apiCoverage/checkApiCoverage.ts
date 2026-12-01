import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { apiCallsDirectoryOf } from "./apiCallsDirectoryOf.ts";
import { computeApiCoverage } from "./computeApiCoverage.ts";
import { findGateFailures } from "./findGateFailures.ts";
import { formatApiCoverageReport } from "./formatApiCoverageReport.ts";
import type { ApiCoverageInput } from "./interfaces/ApiCoverageInput.ts";
import type { ApiOperation } from "./interfaces/ApiOperation.ts";
import { readApiCalls } from "./readApiCalls.ts";
import { readApiOperations } from "./readApiOperations.ts";

/**
 * The API coverage gate (ADR G-0013 §3.4), run after Cucumber: compares
 * the recorded calls with the operations and documented statuses of the
 * `/_openapi.json` the run saved from the service (`saveOpenApiDocument`),
 * prints the report and writes `api-coverage.json` to the coverage folder.
 * Returns `true` when the gate passed: every documented status of every
 * operation was hit (`default` and ranges such as `4XX` are not counted;
 * there is no exception list). Fails when the run saved no document.
 */
export function checkApiCoverage(input: ApiCoverageInput): boolean {
  const calls = readApiCalls(apiCallsDirectoryOf(input.coverageDirectory));
  let operations: readonly ApiOperation[];
  try {
    operations = readApiOperations(input.coverageDirectory);
  } catch (error) {
    console.error(`API coverage gate: FAILED. ${error instanceof Error ? error.message : String(error)}`);
    return false;
  }
  const coverage = computeApiCoverage(operations, calls);
  console.log(formatApiCoverageReport(coverage));
  mkdirSync(input.coverageDirectory, { recursive: true });
  writeFileSync(join(input.coverageDirectory, "api-coverage.json"), `${JSON.stringify(coverage, null, 2)}\n`);
  return findGateFailures(coverage).length === 0;
}
