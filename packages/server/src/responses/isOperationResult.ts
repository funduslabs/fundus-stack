import type { OperationResult } from "../responses/interfaces/OperationResult.ts";

/**
 * Whether a route returned an {@link OperationResult} rather than a
 * `Response`, an error or another value h3 writes itself.
 */
export function isOperationResult(value: unknown): value is OperationResult {
  if (typeof value !== "object" || value === null) return false;
  if (value instanceof Response || value instanceof Error) return false;
  return "status" in value && typeof value.status === "number";
}
