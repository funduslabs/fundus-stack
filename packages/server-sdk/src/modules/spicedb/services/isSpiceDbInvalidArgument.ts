import type { ISpiceDbError } from "../interfaces/ISpiceDbError.ts";

/**
 * Whether an error is SpiceDB refusing the request itself (`400`: unknown
 * definition, permission or relation, malformed id), as opposed to SpiceDB
 * being unavailable.
 *
 * @param error - The error of a failed call, or any other value.
 * @returns `true` for a `SpiceDbError` with status `400`.
 */
export function isSpiceDbInvalidArgument(error: unknown): error is ISpiceDbError {
  return (
    typeof error === "object" && error !== null && "spiceDbStatus" in error && error.spiceDbStatus === 400
  );
}
