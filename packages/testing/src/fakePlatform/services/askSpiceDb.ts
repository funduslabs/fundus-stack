import { isSpiceDbInvalidArgument } from "@fundusstack/authz";
import { FundusError } from "@fundusstack/core";

/**
 * Runs SpiceDB calls of a request; SpiceDB refusing the request itself
 * (unknown definition, permission or relation) becomes the caller's `400`
 * `invalid_request`, as on the platform.
 */
export async function askSpiceDb<T>(work: () => Promise<T>): Promise<T> {
  try {
    return await work();
  } catch (error) {
    if (isSpiceDbInvalidArgument(error)) {
      throw new FundusError("invalid_request", error.message, { status: 400, cause: error });
    }
    throw error;
  }
}
