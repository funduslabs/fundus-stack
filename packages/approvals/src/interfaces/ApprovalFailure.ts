import type { ApprovalFailureCode } from "./ApprovalFailureCode.ts";

/** An expected refusal of an approval function. */
export interface ApprovalFailure {
  /** Stable code to branch on and to map to an HTTP status. */
  readonly code: ApprovalFailureCode;
  /** English explanation for logs and error details. */
  readonly message: string;
}
