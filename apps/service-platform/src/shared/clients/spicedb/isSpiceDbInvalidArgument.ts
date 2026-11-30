import type { SpiceDbError } from "./interfaces/SpiceDbError.ts";

/**
 * Whether an error is SpiceDB refusing the request itself (`400`: unknown
 * definition, permission or relation, malformed id), as opposed to SpiceDB
 * being unavailable.
 */
export function isSpiceDbInvalidArgument(error: unknown): error is SpiceDbError {
  return error instanceof Error && "spiceDbStatus" in error && error.spiceDbStatus === 400;
}
