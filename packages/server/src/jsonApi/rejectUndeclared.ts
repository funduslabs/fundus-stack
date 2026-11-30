import { FundusError } from "@fundusstack/core";

/**
 * Throws `400` `invalid_request` for the first value that the operation does
 * not declare for a query parameter.
 */
export function rejectUndeclared(
  parameter: string,
  values: readonly string[],
  allowed: readonly string[],
): void {
  const undeclared = values.find((value) => !allowed.includes(value));
  if (undeclared === undefined) return;
  throw new FundusError("invalid_request", `${parameter} does not support "${undeclared}".`, {
    status: 400,
    details: { source: { parameter } },
  });
}
