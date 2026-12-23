import { workerNumber } from "../workerNumber.ts";

/** How many operator addresses scenarios can claim in one run. */
const POOL_SIZE = 200;

/**
 * Operator addresses listed in the test configuration that scenarios claim
 * one by one (`claimOperatorAddress`), so each scenario's operator signs
 * in for the first time. One pool per worker, as the workers share the
 * stand-in mail service.
 */
export const operatorPoolAddresses: readonly string[] = Array.from(
  { length: POOL_SIZE },
  (_value, index) => `operator-w${workerNumber()}-${index + 1}@mail.test`,
);
