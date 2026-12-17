import type { Invitation } from "../../../interfaces/Invitation.ts";

/**
 * The status of an invitation as shown: a pending one past its expiry is
 * `expired`.
 */
export function invitationStatusOf(invitation: Invitation): Invitation["status"] {
  if (invitation.status === "pending" && invitation.expiresAt.getTime() <= Date.now()) return "expired";
  return invitation.status;
}
