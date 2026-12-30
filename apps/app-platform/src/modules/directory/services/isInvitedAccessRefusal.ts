import { FundusError } from "@fundusstack/platform-sdk/core";
import { invalidFieldsOf } from "../../../services/invalidFieldsOf.ts";

/**
 * Whether the platform refused an invitation for its teams or roles, not
 * for its address: the caller may not give them, or one is gone.
 *
 * @param error The error of the invitation.
 * @returns Whether the teams or roles are the reason.
 */
export function isInvitedAccessRefusal(error: unknown): boolean {
  if (error instanceof FundusError && error.code === "permission_not_held") return true;
  const invalid = invalidFieldsOf(error);
  return invalid.has("roles") || invalid.has("teams");
}
