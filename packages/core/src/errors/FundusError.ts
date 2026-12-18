import type { IErrorCode } from "../interfaces/IErrorCode.ts";
import type { IFundusErrorArgs } from "../interfaces/IFundusErrorArgs.ts";
import { ERROR_CODES } from "./ERROR_CODES.ts";

/**
 * The thrown error of code that does not return an `IResult` yet.
 *
 * @deprecated Return an `IResult` with an `IError` instead. Removed once
 * every package and service has moved.
 */
export class FundusError extends Error {
  override readonly name = "FundusError";
  readonly code: IErrorCode;
  readonly status: number;
  readonly details: Record<string, unknown> | undefined;

  constructor(code: IErrorCode, message: string, options: IFundusErrorArgs = {}) {
    super(message, options.cause === undefined ? undefined : { cause: options.cause });
    this.code = code;
    // The fallback is for callers without type checks.
    this.status = options.status ?? ERROR_CODES[code]?.status ?? 500;
    this.details = options.details;
  }

  toJSON(): { code: string; message: string; details?: Record<string, unknown> } {
    return this.details
      ? { code: this.code, message: this.message, details: this.details }
      : { code: this.code, message: this.message };
  }
}
