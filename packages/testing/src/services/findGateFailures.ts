import type { ApiCoverage } from "../interfaces/ApiCoverage.ts";
import type { OperationCoverage } from "../interfaces/OperationCoverage.ts";

/**
 * The operations that fail the gate: every one that misses a documented
 * status (ADR G-0013 §3.4: 100 % of operations × documented statuses).
 */
export function findGateFailures(coverage: ApiCoverage): readonly OperationCoverage[] {
  return coverage.operations.filter((operation) => operation.state !== "complete");
}
