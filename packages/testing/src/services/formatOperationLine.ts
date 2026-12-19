import type { IOperationCoverage } from "../interfaces/IOperationCoverage.ts";

/**
 * One report line: operation, method and path, then the statuses hit and
 * missing, e.g. `listUsers GET /organization/users  hit 400  missing 200 401 429`.
 *
 * @param operation - The coverage of one operation, with the statuses hit and missing.
 * @returns The indented line, noting `(answers 501)` for an operation not implemented.
 */
export function formatOperationLine(operation: IOperationCoverage): string {
  const hit = operation.hit.length === 0 ? "" : `  hit ${operation.hit.join(" ")}`;
  const notImplemented = operation.isNotImplemented ? "  (answers 501)" : "";
  return `  ${operation.operationId} ${operation.method} ${operation.path}${hit}  missing ${operation.missing.join(" ")}${notImplemented}`;
}
