import { err, type IResult } from "@fundusstack/platform-sdk/core";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { IApprovalFailureCode } from "../interfaces/IApprovalFailureCode.ts";

/** Builds the failed `Result` of an approval function.
 *
 * @param code - The machine-readable failure code.
 * @param message - The human-readable explanation of the failure.
 * @returns A failed result carrying the code and the message.
 */
export function failure(code: IApprovalFailureCode, message: string): IResult<never, IApprovalFailure> {
  return err({ code, message });
}
