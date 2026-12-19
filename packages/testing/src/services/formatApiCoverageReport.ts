import { findGateFailures } from "./findGateFailures.ts";
import { formatOperationLine } from "./formatOperationLine.ts";
import type { IApiCoverage } from "../interfaces/IApiCoverage.ts";

/**
 * The text report of the gate: totals, the operations that fail it,
 * statuses received that the document does not list, and the verdict.
 *
 * @param coverage - The API coverage of a run, with its totals and operations.
 * @returns The report, lines joined by newlines.
 */
export function formatApiCoverageReport(coverage: IApiCoverage): string {
  const { operations, documentedStatuses, hitStatuses } = coverage;
  const complete = operations.filter((operation) => operation.state === "complete");
  const failures = findGateFailures(coverage);
  const undocumented = operations.filter((operation) => operation.undocumented.length > 0);
  const percent = documentedStatuses === 0 ? 100 : (hitStatuses / documentedStatuses) * 100;
  const lines = [
    `API coverage: ${hitStatuses} of ${documentedStatuses} documented statuses (${percent.toFixed(1)} %), ${complete.length} of ${operations.length} operations complete.`,
  ];
  if (failures.length > 0) {
    lines.push(
      "",
      `Missing statuses that fail the gate (${failures.length} operations):`,
      ...failures.map(formatOperationLine),
    );
  }
  if (undocumented.length > 0) {
    lines.push(
      "",
      "Statuses received that the document does not list for the operation (fix the document or the service):",
      ...undocumented.map((operation) => `  ${operation.operationId}: ${operation.undocumented.join(" ")}`),
    );
  }
  lines.push(
    "",
    failures.length === 0
      ? "API coverage gate: passed."
      : `API coverage gate: FAILED (${failures.length} operations).`,
  );
  return lines.join("\n");
}
