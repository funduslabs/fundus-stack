import { isErrorCode } from "@fundusstack/core";
import type { RequestError } from "../interfaces/RequestError.ts";

/**
 * Whether a value is a `RequestError`: an object, not an `Error`, with a
 * code of the registry and a `detail`.
 *
 * @param value - Any value, e.g. the `data` of an `HTTPError`.
 * @returns `true` for a `RequestError`.
 */
export function isRequestError(value: unknown): value is RequestError {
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
