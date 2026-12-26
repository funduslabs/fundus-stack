import type { IOperationCoverage } from "./IOperationCoverage.ts";

/**
 * The result of comparing the recorded calls with the OpenAPI document.
 */
export interface IApiCoverage {
  /** Every operation of the document, in document order. */
  readonly operations: readonly IOperationCoverage[];
  /** Number of documented operation × status pairs the gate counts. */
  readonly documentedStatuses: number;
  /** Number of those pairs some scenario hit. */
  readonly hitStatuses: number;
}
