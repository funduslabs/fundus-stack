/**
 * @file The steps of the contract features of `@fundusstack/testing` that read the database directly
 * (`dataIsolation`), which the platform runs as database tests.
 */
import { defineDatabaseContractSteps } from "@fundusstack/testing";
import { platformContractOptions } from "../../support/contract/platformContractOptions.ts";

defineDatabaseContractSteps(platformContractOptions);
