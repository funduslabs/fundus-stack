import type { IResult } from "@fundusstack/core";
import { recordDecision } from "./recordDecision.ts";
import type { ApprovalChange } from "../interfaces/ApprovalChange.ts";
import type { ApprovalFailure } from "../interfaces/ApprovalFailure.ts";
import type { DecideApprovalRequestInput } from "../interfaces/DecideApprovalRequestInput.ts";

/**
 * Records a rejection; one rejection rejects the request, even after earlier
 * approvals. Fails like {@link approveApprovalRequest}.
 */
export function rejectApprovalRequest(
  input: DecideApprovalRequestInput,
): IResult<ApprovalChange, ApprovalFailure> {
  return recordDecision({ ...input, outcome: "rejected" });
}
