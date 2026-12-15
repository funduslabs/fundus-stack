/**
 * @file The steps of the contract test suite of `@fundusstack/testing`: the contract features the platform runs, the
 * two-tenant probes of its isolation features and the outbox event hooks.
 */
import { defineContractSteps } from "@fundusstack/testing";
import { platformContractOptions } from "../support/contract/platformContractOptions.ts";

defineContractSteps(platformContractOptions);
