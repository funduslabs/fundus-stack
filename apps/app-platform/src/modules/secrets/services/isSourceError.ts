import { FundusError } from "@fundusstack/platform-sdk/core";
import { SOURCE_ERROR_CODES } from "../constants/SOURCE_ERROR_CODES.ts";

/**
 * Whether a request failed because a secret source did not answer as it should.
 *
 * @param error The error of the request.
 * @returns `true` for the errors of a source.
 */
export function isSourceError(error: unknown): boolean {
  return error instanceof FundusError && SOURCE_ERROR_CODES.some((code) => code === error.code);
}
