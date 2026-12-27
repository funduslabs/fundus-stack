/**
 * @file The steps of the contract test suite of `@fundusstack/testing-sdk`: the contract features the platform runs and
 * the two-tenant probes of its isolation features.
 */
import { defineContractSteps } from "@fundusstack/testing-sdk/contract";
import { platformContractOptions } from "../support/contract/platformContractOptions.ts";

defineContractSteps(platformContractOptions);
