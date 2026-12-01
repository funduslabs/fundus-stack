/**
 * @file The API coverage gate (ADR G-0013 §3.4), run after Cucumber by
 * `pnpm test`: every documented status of every operation of the
 * service's `/_openapi.json` (saved by the run in `coverage/openapi.json`)
 * must have been hit, or the run fails. The report is printed and written
 * to `coverage/api-coverage.json`.
 */
import { checkApiCoverage } from "@fundusstack/testing";
import { coverageDirectory } from "../support/coverageDirectory.ts";

if (!checkApiCoverage({ coverageDirectory })) process.exitCode = 1;
