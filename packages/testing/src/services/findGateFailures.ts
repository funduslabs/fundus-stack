import type { IApiCoverage } from "../interfaces/IApiCoverage.ts";
import type { IOperationCoverage } from "../interfaces/IOperationCoverage.ts";

/**
 * The operations that fail the gate: every one that misses a documented
 * status (ADR G-0013 §3.4: 100 % of operations × documented statuses).
 */
export function findGateFailures(coverage: IApiCoverage): readonly IOperationCoverage[] {
  return coverage.operations.filter((operation) => operation.state !== "complete");
}
