import { ERROR_CODES, type IErrorCode } from "@fundusstack/core";
import type { ApiError } from "@fundusstack/api-client";

/**
 * An `ApiError` of the SDK itself, with the status of its code.
 *
 * @param code - The code of the registry.
 * @param detail - What is wrong.
 * @returns The error.
 */
export function platformError(code: IErrorCode, detail: string): ApiError {
  return { code, detail, status: ERROR_CODES[code].status, errors: [] };
}
