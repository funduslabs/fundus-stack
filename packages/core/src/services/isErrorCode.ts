import { ERROR_CODES } from "../errors/ERROR_CODES.ts";
import type { IErrorCode } from "../interfaces/IErrorCode.ts";

/**
 * Whether a value from outside, such as the `code` of another service's
 * answer, is a code of the registry.
 *
 * @param value - The value to check.
 * @returns `true` for a registered code.
 */
export function isErrorCode(value: unknown): value is IErrorCode {
  return typeof value === "string" && Object.hasOwn(ERROR_CODES, value);
}
