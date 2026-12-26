import type { IErrorCode } from "@fundusstack/platform-sdk/core";
import type { IErrorDetail } from "./IErrorDetail.ts";
import type { IErrorSource } from "./IErrorSource.ts";

/**
 * Why a request fails, as a value: an `IError` of `core` with what an error
 * response needs beyond one error object. The response has the status of
 * `ERROR_CODES[code]`; `toHttpError` turns it into the error a file route
 * throws.
 */
export interface IRequestError {
  /** What happened, for programs: a code of the error code registry. */
  readonly code: IErrorCode;
  /** What happened in this case, for people. */
  readonly detail: string;
  /** Where the single problem is; becomes `source` of the error object. */
  readonly source?: IErrorSource | undefined;
  /** Facts for a program beyond the code, shown in `meta` of the error; never a secret. */
  readonly meta?: Readonly<Record<string, unknown>> | undefined;
  /** Several problems, one error object each, in place of `detail` and `source`. */
  readonly errors?: readonly IErrorDetail[] | undefined;
  /** Response headers that belong to the error, e.g. `Allow` or `WWW-Authenticate`. */
  readonly headers?: Readonly<Record<string, string>> | undefined;
  /** Further fields of the log entry of a server error; never part of the response. */
  readonly log?: Readonly<Record<string, unknown>> | undefined;
  /** What caused the failure; only logged. */
  readonly cause?: unknown;
}
