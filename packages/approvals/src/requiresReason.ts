import type { RequiresReasonInput } from "./interfaces/RequiresReasonInput.ts";

/**
 * Whether the decision needs a reason. Fails closed: a stored rule this
 * package does not know requires one.
 */
export function requiresReason(input: RequiresReasonInput): boolean {
  const { policy, outcome } = input;
  if (policy.decisionReason === "optional") return false;
  if (policy.decisionReason === "rejection") return outcome === "rejected";
  return true;
}
