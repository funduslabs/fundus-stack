// Throwaway proof for FUN-214: a dependency under a licence that § 5.8 does not list.
import "argparse";

/**
 * @file The steps of the contract test suite of `@funduslabs/testing`: the contract features the platform runs, the
 * two-tenant probes of its isolation features and the outbox event hooks.
 */
import { defineContractSteps } from "@funduslabs/testing";
import { platformContractOptions } from "../support/contract/platformContractOptions.ts";

defineContractSteps(platformContractOptions);
