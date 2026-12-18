import type { IRequiresReasonArgs } from "../interfaces/IRequiresReasonArgs.ts";

/**
 * Whether the decision needs a reason under a policy that `checkPolicy`
 * accepted.
 */
export function requiresReason(input: IRequiresReasonArgs): boolean {
  const { policy, outcome } = input;
  if (policy.decisionReason === "optional") return false;
  if (policy.decisionReason === "rejection") return outcome === "rejected";
  return true;
}
