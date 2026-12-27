import { RATE_LIMIT_STATUS } from "../constants/RATE_LIMIT_STATUS.ts";
import type { IApiCall } from "../interfaces/IApiCall.ts";
import type { IApiCoverage } from "../interfaces/IApiCoverage.ts";
import type { IApiOperation } from "../interfaces/IApiOperation.ts";
import type { IOperationCoverage } from "../interfaces/IOperationCoverage.ts";

/** A single status code, unlike `default` and ranges like `4XX`, which the gate does not count. */
const COUNTED_STATUS = /^\d{3}$/;

/** Status of the shared `notImplemented` handler. */
const NOT_IMPLEMENTED = "501";

/**
 * Compares the recorded calls with the operations of the OpenAPI document: per operation the
 * documented statuses that were hit and missed, the statuses received that
 * the document does not list, and whether the operation is built yet. A
 * documented `429` (`RATE_LIMIT_STATUS`) is not counted, hit or not.
 *
 * @param operations - The operations of the OpenAPI document with their documented statuses.
 * @param calls - The calls the Cucumber processes recorded, each with the status it received.
 * @returns The coverage of every operation.
 */
export function computeApiCoverage(
  operations: readonly IApiOperation[],
  calls: readonly IApiCall[],
): IApiCoverage {
  const received = new Map<string, Set<string>>();
  for (const call of calls) {
    if (call.operationId === undefined) continue;
    const statuses = received.get(call.operationId) ?? new Set<string>();
    statuses.add(String(call.status));
    received.set(call.operationId, statuses);
  }
  const coverage = operations.map((operation): IOperationCoverage => {
    const statuses = received.get(operation.operationId) ?? new Set<string>();
    const listed = Object.keys(operation.responses).filter((status) => COUNTED_STATUS.test(status));
    const documented = listed.filter((status) => status !== RATE_LIMIT_STATUS);
    const hit = documented.filter((status) => statuses.has(status));
    const missing = documented.filter((status) => !statuses.has(status));
    const hasSucceeded = hit.some((status) => status.startsWith("2") || status.startsWith("3"));
    return {
      operationId: operation.operationId,
      method: operation.method,
      path: operation.path,
      documented,
      hit,
      missing,
      undocumented: [...statuses]
        .filter((status) => !listed.includes(status) && status !== NOT_IMPLEMENTED)
        .toSorted(),
      isNotImplemented: statuses.has(NOT_IMPLEMENTED),
      state: missing.length === 0 ? "complete" : hasSucceeded ? "implemented" : "pending",
    };
  });
  return {
    operations: coverage,
    documentedStatuses: coverage.reduce((sum, operation) => sum + operation.documented.length, 0),
    hitStatuses: coverage.reduce((sum, operation) => sum + operation.hit.length, 0),
  };
}
