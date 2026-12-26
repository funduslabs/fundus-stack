/**
 * @file Run by `pnpm test:features` before Cucumber: removes the recorded
 * API calls of earlier runs, so the gate counts only this run.
 */
import { resetCoverage } from "@fundusstack/testing-sdk/coverage";
import { coverageDirectory } from "../test/support/coverageDirectory.ts";

resetCoverage(coverageDirectory);
