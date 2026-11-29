import { FundusError, isFundusError } from "@fundusstack/core";

/**
 * Returns the error itself when it is a `FundusError`, and a generic `500`
 * `internal` error (keeping the original as `cause`) for anything else, so
 * nothing unexpected leaks into a response.
 */
export function toInternalError(error: unknown): FundusError {
  if (isFundusError(error)) return error;
  return new FundusError("internal", "The request could not be completed.", { status: 500, cause: error });
}
