import type { OperationDefinition } from "@fundusstack/server";
import type { ApiCall } from "./interfaces/ApiCall.ts";
import type { ApiCoverage } from "./interfaces/ApiCoverage.ts";
import type { OperationCoverage } from "./interfaces/OperationCoverage.ts";

/** A status code the gate counts; `default` and ranges like `4XX` are not counted. */
const COUNTED_STATUS = /^\d{3}$/;

/** Status of the shared `notImplemented` handler. */
const NOT_IMPLEMENTED = "501";

/**
 * Compares the recorded calls with the route table: per operation the
 * documented statuses that were hit and missed, the statuses received that
 * the document does not list, and whether the operation is built yet.
 */
export function computeApiCoverage(
  operations: Readonly<Record<string, OperationDefinition>>,
  calls: readonly ApiCall[],
): ApiCoverage {
  const received = new Map<string, Set<string>>();
  for (const call of calls) {
    if (call.operationId === undefined) continue;
    const statuses = received.get(call.operationId) ?? new Set<string>();
    statuses.add(String(call.status));
    received.set(call.operationId, statuses);
  }
  const coverage = Object.values(operations).map((operation): OperationCoverage => {
    const statuses = received.get(operation.operationId) ?? new Set<string>();
    const documented = Object.keys(operation.responses).filter((status) => COUNTED_STATUS.test(status));
    const hit = documented.filter((status) => statuses.has(status));
    const missing = documented.filter((status) => !statuses.has(status));
    const succeeded = hit.some((status) => status.startsWith("2") || status.startsWith("3"));
    return {
      operationId: operation.operationId,
      method: operation.method,
      path: operation.path,
      documented,
      hit,
      missing,
      undocumented: [...statuses]
        .filter((status) => !documented.includes(status) && status !== NOT_IMPLEMENTED)
        .toSorted(),
      notImplemented: statuses.has(NOT_IMPLEMENTED),
      state: missing.length === 0 ? "complete" : succeeded ? "implemented" : "pending",
    };
  });
  return {
    operations: coverage,
    documentedStatuses: coverage.reduce((sum, operation) => sum + operation.documented.length, 0),
    hitStatuses: coverage.reduce((sum, operation) => sum + operation.hit.length, 0),
  };
}
