/**
 * @file The steps of the contract test suite of `@funduslabs/testing`
 * (ADR G-0011 §12): the contract features the platform runs, the
 * two-tenant probes of its isolation features and the outbox event hooks.
 */
import { defineContractSteps } from "@funduslabs/testing";
import { platformContractOptions } from "../support/contract/platformContractOptions.ts";

defineContractSteps(platformContractOptions);
