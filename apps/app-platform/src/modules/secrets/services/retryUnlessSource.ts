import { retryServerErrors } from "../../../services/retryServerErrors.ts";
import { isSourceError } from "./isSourceError.ts";

/**
 * Whether a failed read is tried again: like every read of the host, but not
 * when a secret source failed, which the page says at once with a button to
 * try again.
 *
 * @param failureCount How often the read failed.
 * @param error The last error.
 * @returns Whether to try again.
 */
export function retryUnlessSource(failureCount: number, error: Error): boolean {
  return !isSourceError(error) && retryServerErrors(failureCount, error);
}
