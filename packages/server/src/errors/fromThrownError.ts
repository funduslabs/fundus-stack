import { ERROR_CODES, isErrorCode } from "@fundusstack/core";
import type { IErrorDetails } from "../interfaces/IErrorDetails.ts";
import type { IResponseError } from "../interfaces/IResponseError.ts";

/**
 * The response error of a thrown `Error` with a code of the registry, its
 * `status` and its `details` (the deprecated `FundusError` of `core`, which
 * services throw until they return `IResult`).
 *
 * @param value - What was thrown.
 * @returns The error, or `undefined` for any other value.
 */
export function fromThrownError(value: unknown): IResponseError | undefined {
  if (!(value instanceof Error) || !("code" in value) || !isErrorCode(value.code)) return undefined;
  const status = "status" in value && typeof value.status === "number" ? value.status : undefined;
  const details: IErrorDetails =
    "details" in value && typeof value.details === "object" && value.details !== null ? value.details : {};
  return {
    code: value.code,
    status: status ?? ERROR_CODES[value.code].status,
    detail: value.message,
    source: details.source,
    errors: Array.isArray(details.errors) ? details.errors : undefined,
    headers: details.headers,
    log: details.log,
    cause: value.cause ?? value,
  };
}
