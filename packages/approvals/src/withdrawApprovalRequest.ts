import { ok, type Result } from "@funduslabs/core";
import { checkActionable } from "./checkActionable.ts";
import { normalizeReason } from "./normalizeReason.ts";
import type { ApprovalChange } from "./interfaces/ApprovalChange.ts";
import type { ApprovalFailure } from "./interfaces/ApprovalFailure.ts";
import type { WithdrawApprovalRequestInput } from "./interfaces/WithdrawApprovalRequestInput.ts";

/**
 * Withdraws a pending request. Fails with `tenant_mismatch`,
 * `request_closed` or `request_expired`.
 */
export function withdrawApprovalRequest(
  input: WithdrawApprovalRequestInput,
): Result<ApprovalChange, ApprovalFailure> {
  const { request, actor, tenantId } = input;
  const now = input.now ?? new Date();
  const notActionable = checkActionable({ request, tenantId, now });
  if (notActionable) return notActionable;

  const occurredAt = now.toISOString();
  const reason = normalizeReason(input.reason);
  return ok({
    kind: "withdrawn",
    request: {
      ...request,
      status: "withdrawn",
      closedAt: occurredAt,
      closedBy: actor,
      ...(reason === undefined ? {} : { withdrawalReason: reason }),
    },
    actor,
    occurredAt,
  });
}
