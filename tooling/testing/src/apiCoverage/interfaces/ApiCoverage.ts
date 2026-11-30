import type { OperationCoverage } from "./OperationCoverage.ts";

/**
 * The result of comparing the recorded calls with the route table.
 */
export interface ApiCoverage {
  /** Every operation of the route table, in route table order. */
  readonly operations: readonly OperationCoverage[];
  /** Number of documented operation × status pairs. */
  readonly documentedStatuses: number;
  /** Number of those pairs some scenario hit. */
  readonly hitStatuses: number;
}
