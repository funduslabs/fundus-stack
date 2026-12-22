/**
 * @file The API coverage gate, run after Cucumber by
 * `pnpm test`: every documented status but `429` of every operation of the
 * service's `/_openapi.json` (saved by the run in `coverage/openapi.json`)
 * must have been hit, or the run fails. The report is printed and written
 * to `coverage/api-coverage.json`.
 */
import { checkApiCoverage } from "@fundusstack/testing-sdk/coverage";
import { coverageDirectory } from "../test/support/coverageDirectory.ts";

const gate = checkApiCoverage({ coverageDirectory });
console.log(gate.report);
if (!gate.hasPassed) process.exitCode = 1;
