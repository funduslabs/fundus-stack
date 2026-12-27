import type { IErrorCode } from "@fundusstack/platform-sdk/core";
import { type IRequestError, WAY_OUT_HEADERS } from "@fundusstack/server-sdk/http";

/**
 * An answer of the way out itself: the error with the header that tells the
 * service that it is not the answer of the target.
 *
 * @param input - The code, the detail, which must not name a resolved address,
 *   and what caused it, which is only logged.
 * @returns The error.
 */
export function wayOutError(input: {
  readonly code: IErrorCode;
  readonly detail: string;
  readonly cause?: unknown;
}): IRequestError {
  return { ...input, headers: { [WAY_OUT_HEADERS.error]: input.code } };
}
