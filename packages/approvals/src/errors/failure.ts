import { err, type IResult } from "@fundusstack/core";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { IApprovalFailureCode } from "../interfaces/IApprovalFailureCode.ts";

/** Builds the failed `Result` of an approval function. */
export function failure(code: IApprovalFailureCode, message: string): IResult<never, IApprovalFailure> {
  return err({ code, message });
}
