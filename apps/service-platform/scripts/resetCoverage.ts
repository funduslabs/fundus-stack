/**
 * @file Run by `pnpm test` before Cucumber: removes the recorded API calls
 * and the V8 coverage of earlier runs, so the gate and the line coverage
 * count only this run.
 */
import { resetCoverage } from "@fundusstack/testing";
import { coverageDirectory } from "../test/support/coverageDirectory.ts";

resetCoverage(coverageDirectory);
