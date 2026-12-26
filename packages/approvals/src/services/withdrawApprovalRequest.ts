import { ok, type IResult } from "@fundusstack/platform-sdk/core";
import { checkActionable } from "./checkActionable.ts";
import { normalizeReason } from "./normalizeReason.ts";
import { snapshotActor } from "./snapshotActor.ts";
import type { IApprovalChange } from "../interfaces/IApprovalChange.ts";
import type { IApprovalFailure } from "../interfaces/IApprovalFailure.ts";
import type { IWithdrawApprovalRequestArgs } from "../interfaces/IWithdrawApprovalRequestArgs.ts";

/**
 * Withdraws a pending request. Fails with `invalid_request` (invalid
 * `now`), `tenant_mismatch`,
 * `request_closed` or `request_expired`.
 *
 * @param input - The request, the withdrawing principal, an optional reason and the time of the withdrawal.
 * @returns The `withdrawn` change to store, or the failure code named above.
 */
export function withdrawApprovalRequest(
  input: IWithdrawApprovalRequestArgs,
): IResult<IApprovalChange, IApprovalFailure> {
  const { request, tenantId } = input;
  const now = input.now ?? new Date();
  const notActionable = checkActionable({ request, tenantId, now });
  if (notActionable) return notActionable;

  const occurredAt = now.toISOString();
  const actor = snapshotActor(input.actor);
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
