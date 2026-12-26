import { ERROR_CODES } from "../../core/errors/ERROR_CODES.ts";
import type { IErrorCode } from "../../core/interfaces/IErrorCode.ts";
import type { IApiError } from "../../api/interfaces/IApiError.ts";

/**
 * An `ApiError` of the SDK itself, with the status of its code.
 *
 * @param code - The code of the registry.
 * @param detail - What is wrong.
 * @returns The error.
 */
export function platformError(code: IErrorCode, detail: string): IApiError {
  return { code, detail, status: ERROR_CODES[code].status, errors: [] };
}
