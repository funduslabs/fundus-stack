import type { IErrorCode } from "@fundusstack/core";
import type { ApiErrorObject } from "./ApiErrorObject.ts";

/**
 * Why a call of a Fundus service failed, as a value: the error of every
 * `IResult` of this package and the SDKs built on it.
 */
export interface ApiError {
  /** What happened, for programs: a code of the error code registry. */
  readonly code: IErrorCode;
  /** What happened in this case, for people. */
  readonly detail: string;
  /** HTTP status of the answer, or `503` when the service could not be reached and `502` for an unreadable answer. */
  readonly status: number;
  /** Every error object of the answer, in the shape `@fundusstack/server` writes. */
  readonly errors: readonly ApiErrorObject[];
  /** Seconds of `Retry-After`, when the answer has it. */
  readonly retryAfter?: number | undefined;
  /** What caused the failure, e.g. the error of `fetch`; never shown to people. */
  readonly cause?: unknown;
}
