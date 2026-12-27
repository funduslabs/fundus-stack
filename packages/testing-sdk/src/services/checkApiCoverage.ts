import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { apiCallsDirectoryOf } from "./apiCallsDirectoryOf.ts";
import { computeApiCoverage } from "./computeApiCoverage.ts";
import { findGateFailures } from "./findGateFailures.ts";
import { formatApiCoverageReport } from "./formatApiCoverageReport.ts";
import type { ICoverageGate } from "../interfaces/ICoverageGate.ts";
import type { IApiCoverageSettings } from "../interfaces/IApiCoverageSettings.ts";
import { readApiCalls } from "./readApiCalls.ts";
import { readApiOperations } from "./readApiOperations.ts";

/**
 * The API coverage gate, run after Cucumber: compares
 * the recorded calls with the operations and documented statuses of the
 * `/_openapi.json` the run saved from the service (`saveOpenApiDocument`)
 * and writes `api-coverage.json` to the coverage folder. The gate passed
 * when every documented status of every operation was hit (`default`, ranges
 * such as `4XX` and `429`, `RATE_LIMIT_STATUS`, are not counted; there is no
 * exception list). Fails
 * when the run saved no document.
 *
 * @param input - The coverage folder.
 * @returns Whether the gate passed, and the report for the caller to print.
 */
export function checkApiCoverage(input: IApiCoverageSettings): ICoverageGate {
  const calls = readApiCalls(apiCallsDirectoryOf(input.coverageDirectory));
  const operations = readApiOperations(input.coverageDirectory);
  if (!operations.isOk) {
    return { hasPassed: false, report: `API coverage gate: FAILED. ${operations.error.detail}` };
  }
  const coverage = computeApiCoverage(operations.value, calls);
  mkdirSync(input.coverageDirectory, { recursive: true });
  writeFileSync(join(input.coverageDirectory, "api-coverage.json"), `${JSON.stringify(coverage, null, 2)}\n`);
  return { hasPassed: findGateFailures(coverage).length === 0, report: formatApiCoverageReport(coverage) };
}
