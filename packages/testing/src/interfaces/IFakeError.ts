import type { IErrorCode } from "@fundusstack/platform-sdk/core";
import type { IErrorSource } from "./IErrorSource.ts";

/**
 * Why the fake platform refuses a request, as a value: an `IError` whose
 * `source` may also be a header, as on the platform. The answer has the
 * status of `ERROR_CODES[code]`.
 */
export interface IFakeError {
  /** What happened, for programs: a code of the error code registry. */
  readonly code: IErrorCode;
  /** What happened in this case, for people. */
  readonly detail: string;
  /** Where the problem is; becomes `source` of the error object. */
  readonly source?: IErrorSource | undefined;
  /** What caused the failure; never sent. */
  readonly cause?: unknown;
}
