import { FundusError } from "@fundusstack/core";

/**
 * The error of a path parameter that does not match its schema (e.g. a
 * malformed id): it names nothing that exists, so it is a `404`
 * `not_found`, like a missing resource.
 */
export function resourceNotFoundError(): FundusError {
  return new FundusError("not_found", "The resource does not exist.", { status: 404 });
}
