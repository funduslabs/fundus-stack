import type { TestEnvironment } from "../interfaces/TestEnvironment.ts";
import { operatorPoolAddresses } from "./operatorPoolAddresses.ts";

/**
 * Takes the next unused operator address of the pool in the test
 * configuration; fails when the run used them all.
 */
export function claimOperatorAddress(environment: TestEnvironment): string {
  const address = operatorPoolAddresses[environment.identity.claimedOperators];
  if (address === undefined) throw new Error("The operator pool of the test configuration is used up.");
  environment.identity.claimedOperators += 1;
  return address;
}
