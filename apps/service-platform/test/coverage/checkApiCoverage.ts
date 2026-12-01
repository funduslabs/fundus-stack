/**
 * @file The API coverage gate (ADR G-0013 §3.4), run after Cucumber by
 * `pnpm test`: every documented status of every operation of the
 * generated route table must have been hit, or the run fails. The report
 * is printed and written to `coverage/api-coverage.json`.
 */
import { checkApiCoverage } from "@fundusstack/testing";
import { operations } from "../../src/generated/operations.ts";
import { coverageDirectory } from "../support/coverageDirectory.ts";

if (!checkApiCoverage({ operations, coverageDirectory })) process.exitCode = 1;
