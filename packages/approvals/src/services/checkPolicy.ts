import type { IResult } from "@fundusstack/core";
import { failure } from "../errors/failure.ts";
import type { ApprovalFailure } from "../interfaces/ApprovalFailure.ts";
import type { ApprovalPolicy } from "../interfaces/ApprovalPolicy.ts";
import type { ApprovalReasonRule } from "../interfaces/ApprovalReasonRule.ts";
import type { ApprovalSeparation } from "../interfaces/ApprovalSeparation.ts";

/** Upper bound of `requiredApprovals`, to catch mistakes such as a missing unit. */
const MAX_REQUIRED_APPROVALS = 100;

/** Valid values of `ApprovalPolicy.separation`. */
const SEPARATIONS: readonly unknown[] = [
  "four_eyes",
  "none",
] as const satisfies readonly ApprovalSeparation[];

/** Valid values of `ApprovalPolicy.decisionReason`. */
const REASON_RULES: readonly unknown[] = [
  "always",
  "rejection",
  "optional",
] as const satisfies readonly ApprovalReasonRule[];

/**
 * Checks a policy from configuration or from a stored request, since either
 * may hold values this package does not know. Returns the `invalid_request`
 * failure, or `undefined` when the policy is valid.
 */
export function checkPolicy(policy: ApprovalPolicy): IResult<never, ApprovalFailure> | undefined {
  if (!SEPARATIONS.includes(policy.separation)) {
    return failure("invalid_request", "separation must be four_eyes or none.");
  }
  if (!REASON_RULES.includes(policy.decisionReason)) {
    return failure("invalid_request", "decisionReason must be always, rejection or optional.");
  }
  const { requiredApprovals } = policy;
  if (
    !Number.isInteger(requiredApprovals) ||
    requiredApprovals < 1 ||
    requiredApprovals > MAX_REQUIRED_APPROVALS
  ) {
    return failure(
      "invalid_request",
      `requiredApprovals must be an integer from 1 to ${MAX_REQUIRED_APPROVALS}.`,
    );
  }
  return undefined;
}
