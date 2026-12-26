import type { IResult } from "@fundusstack/platform-sdk/core";
import { recordDecision } from "./recordDecision.ts";
import type { IApprovalChange } from "../interfaces/IApprovalChange.ts";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { IApprovalRequestDecision } from "../interfaces/IApprovalRequestDecision.ts";

/**
 * Records an approval. The change is `approved` once the policy's number of
 * different approvers is reached, `approval_recorded` before that. Fails
 * with `invalid_request` (invalid `now` or stored policy), `tenant_mismatch`, `request_closed`, `request_expired`,
 * `approver_is_requester` (four eyes), `already_decided` or `reason_required`.
 *
 * @param input - The request, the approving principal, an optional reason and the time of the decision.
 * @returns The change to store, or the failure code named above.
 */
export function approveApprovalRequest(
  input: IApprovalRequestDecision,
): IResult<IApprovalChange, IApprovalFailure> {
  return recordDecision({ ...input, outcome: "approved" });
}
