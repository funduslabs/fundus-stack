import type { IInvitation } from "../../../interfaces/IInvitation.ts";

/**
 * The status of an invitation as shown: a pending one past its expiry is
 * `expired`.
 *
 * @param invitation - The invitation as stored.
 * @returns The status to show.
 */
export function invitationStatusOf(invitation: IInvitation): IInvitation["status"] {
  if (invitation.status === "pending" && invitation.expiresAt.getTime() <= Date.now()) return "expired";
  return invitation.status;
}
