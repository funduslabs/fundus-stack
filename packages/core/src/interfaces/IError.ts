import type { IErrorCode } from "./IErrorCode.ts";
import type { IErrorSource } from "./IErrorSource.ts";

/**
 * A failure as a value, the error of an `IResult`.
 *
 * The HTTP layer answers it with `ERROR_CODES[code].status` and writes one
 * JSON:API error object: that `status` and `title`, the `code`, the `detail`
 * and, for invalid input, the `source`. The `cause` is only logged.
 */
export interface IError<TCode extends IErrorCode = IErrorCode> {
  /** What happened, for programs. */
  readonly code: TCode;
  /** What happened in this case, for people. */
  readonly detail: string;
  /** Where the invalid input is. */
  readonly source?: IErrorSource | undefined;
  /** What caused the failure; never sent to a client. */
  readonly cause?: unknown;
}
