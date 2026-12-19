import type { IApiCoverage } from "../interfaces/IApiCoverage.ts";
import type { IOperationCoverage } from "../interfaces/IOperationCoverage.ts";

/**
 * The operations that fail the gate: every one that misses a documented
 * status (the gate asks for 100 % of operations × documented statuses).
 *
 * @param coverage - The API coverage of a run, per operation.
 * @returns The operations that are not complete; none when the gate passes.
 */
export function findGateFailures(coverage: IApiCoverage): readonly IOperationCoverage[] {
  return coverage.operations.filter((operation) => operation.state !== "complete");
}
