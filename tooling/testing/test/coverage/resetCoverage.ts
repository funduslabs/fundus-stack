/**
 * @file Run by `pnpm test:features` before Cucumber: removes the saved
 * OpenAPI document and the contract records of earlier runs.
 */
import { resetCoverage } from "../../src/index.ts";
import { coverageDirectory } from "../support/coverageDirectory.ts";

resetCoverage(coverageDirectory);
