import type { IResult } from "@fundusstack/platform-sdk/core";
import { failure } from "../errors/failure.ts";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { IApprovalPolicy } from "../interfaces/IApprovalPolicy.ts";
import type { IApprovalReasonRule } from "../interfaces/IApprovalReasonRule.ts";
import type { IApprovalSeparation } from "../interfaces/IApprovalSeparation.ts";

/** Upper bound of `requiredApprovals`, to catch mistakes such as a missing unit. */
const MAX_REQUIRED_APPROVALS = 100;

/** Valid values of `IApprovalPolicy.separation`. */
const SEPARATIONS: readonly unknown[] = [
  "four_eyes",
  "none",
] as const satisfies readonly IApprovalSeparation[];

/** Valid values of `IApprovalPolicy.decisionReason`. */
const REASON_RULES: readonly unknown[] = [
  "always",
  "rejection",
  "optional",
] as const satisfies readonly IApprovalReasonRule[];

/**
 * Checks a policy from configuration or from a stored request, since either
 * may hold values this package does not know. Returns the `invalid_request`
 * failure, or `undefined` when the policy is valid.
 *
 * @param policy - The policy to check: separation, required approvals and reason rule.
 * @returns The `invalid_request` failure naming the faulty field, or `undefined` when the policy is valid.
 */
export function checkPolicy(policy: IApprovalPolicy): IResult<never, IApprovalFailure> | undefined {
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
