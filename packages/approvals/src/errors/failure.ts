import { err, type IResult } from "@fundusstack/core";
import type { ApprovalFailure } from "../interfaces/ApprovalFailure.ts";
import type { ApprovalFailureCode } from "../interfaces/ApprovalFailureCode.ts";

/** Builds the failed `Result` of an approval function. */
export function failure(code: ApprovalFailureCode, message: string): IResult<never, ApprovalFailure> {
  return err({ code, message });
}
