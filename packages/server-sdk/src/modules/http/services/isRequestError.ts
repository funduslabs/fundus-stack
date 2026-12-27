import { isErrorCode } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "../interfaces/IRequestError.ts";

/**
 * Whether a value is a `RequestError`: an object, not an `Error`, with a
 * code of the registry and a `detail`.
 *
 * @param value - Any value, e.g. the `data` of an `HTTPError`.
 * @returns `true` for a `RequestError`.
 */
export function isRequestError(value: unknown): value is IRequestError {
  return (
    typeof value === "object" &&
    value !== null &&
    !(value instanceof Error) &&
    "code" in value &&
    isErrorCode(value.code) &&
    "detail" in value &&
    typeof value.detail === "string"
  );
}
