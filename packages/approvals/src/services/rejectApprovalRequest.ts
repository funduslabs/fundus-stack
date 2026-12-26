import type { IResult } from "@fundusstack/platform-sdk/core";
import { recordDecision } from "./recordDecision.ts";
import type { IApprovalChange } from "../interfaces/IApprovalChange.ts";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { IApprovalRequestDecision } from "../interfaces/IApprovalRequestDecision.ts";

/**
 * Records a rejection; one rejection rejects the request, even after earlier
 * approvals. Fails like {@link approveApprovalRequest}.
 *
 * @param input - The request, the rejecting principal, an optional reason and the time of the decision.
 * @returns The `rejected` change to store, or the failure code of {@link approveApprovalRequest}.
 */
export function rejectApprovalRequest(
  input: IApprovalRequestDecision,
): IResult<IApprovalChange, IApprovalFailure> {
  return recordDecision({ ...input, outcome: "rejected" });
}
