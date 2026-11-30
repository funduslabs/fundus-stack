import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { apiCallsDirectoryOf } from "./apiCallsDirectoryOf.ts";
import { computeApiCoverage } from "./computeApiCoverage.ts";
import { findGateFailures } from "./findGateFailures.ts";
import { formatApiCoverageReport } from "./formatApiCoverageReport.ts";
import type { ApiCoverageInput } from "./interfaces/ApiCoverageInput.ts";
import { readApiCalls } from "./readApiCalls.ts";

/**
 * The API coverage gate (ADR G-0013 §3.4), run after Cucumber: compares
 * the recorded calls with the route table, prints the report and writes
 * `api-coverage.json` to the coverage folder. Returns `true` when the gate
 * passed: every documented status of every operation was hit (`default`
 * and ranges such as `4XX` are not counted; there is no exception list).
 */
export function checkApiCoverage(input: ApiCoverageInput): boolean {
  const calls = readApiCalls(apiCallsDirectoryOf(input.coverageDirectory));
  const coverage = computeApiCoverage(input.operations, calls);
  console.log(formatApiCoverageReport(coverage));
  mkdirSync(input.coverageDirectory, { recursive: true });
  writeFileSync(join(input.coverageDirectory, "api-coverage.json"), `${JSON.stringify(coverage, null, 2)}\n`);
  return findGateFailures(coverage).length === 0;
}
