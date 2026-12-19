import type { IRequestError } from "../interfaces/IRequestError.ts";

/**
 * The error of a path parameter that does not match its schema (e.g. a
 * malformed id): it names nothing that exists, so it is a `404`
 * `not_found`, like a missing resource.
 *
 * @returns The `not_found` (`404`) error.
 */
export function resourceNotFoundError(): IRequestError {
  return { code: "not_found", detail: "The resource does not exist." };
}
