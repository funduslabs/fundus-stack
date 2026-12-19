import type { IOperationResult } from "../interfaces/IOperationResult.ts";

/**
 * Whether a route returned an {@link IOperationResult} rather than a
 * `Response`, an error or another value h3 writes itself.
 *
 * @param value - What the route returned.
 * @returns `true` when the value is an operation result.
 */
export function isOperationResult(value: unknown): value is IOperationResult {
  if (typeof value !== "object" || value === null) return false;
  if (value instanceof Response || value instanceof Error) return false;
  return "status" in value && typeof value.status === "number";
}
