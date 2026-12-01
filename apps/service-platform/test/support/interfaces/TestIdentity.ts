import type { HarnessOperator } from "./HarnessOperator.ts";

/**
 * Identity state the scenarios of a run share: the harness operator and
 * how many operator addresses of the pool are taken.
 */
export interface TestIdentity {
  /** The operator that creates the scenarios' tenants. */
  readonly harnessOperator: HarnessOperator;
  /** Operator addresses claimed so far. */
  claimedOperators: number;
}
