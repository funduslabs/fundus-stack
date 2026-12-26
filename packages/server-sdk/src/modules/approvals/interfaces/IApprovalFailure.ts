import type { IApprovalFailureCode } from "./IApprovalFailureCode.ts";

/** An expected refusal of an approval function. */
export interface IApprovalFailure {
  /** Stable code to branch on and to map to an HTTP status. */
  readonly code: IApprovalFailureCode;
  /** English explanation for logs and error details. */
  readonly message: string;
}
