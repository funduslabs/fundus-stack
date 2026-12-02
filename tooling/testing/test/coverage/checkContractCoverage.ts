/**
 * @file Run by `pnpm test:features` after Cucumber: the run-level part of
 * the contract tests for the sample product (two-tenant probes, outbox
 * events).
 */
import { checkContractCoverage } from "../../src/index.ts";
import { coverageDirectory } from "../support/coverageDirectory.ts";

if (!checkContractCoverage({ coverageDirectory })) process.exitCode = 1;
