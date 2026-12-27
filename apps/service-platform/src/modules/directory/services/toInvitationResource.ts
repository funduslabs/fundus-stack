import type { IJsonApiResource } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import { invitationStatusOf } from "./invitationStatusOf.ts";

/**
 * Turns an invitation into its `invitations` resource. The token is never
 * part of it.
 *
 * @param _context - The request; not used.
 * @param invitation - The invitation as stored.
 * @returns The resource, with the shown status and links to the inviter, user, roles and teams.
 */
export function toInvitationResource(_context: IRequestContext, invitation: IInvitation): IJsonApiResource {
  return {
    type: "invitations",
    id: invitation.id,
    attributes: {
      email: invitation.email,
      status: invitationStatusOf(invitation),
      expiresAt: invitation.expiresAt.toISOString(),
      createdAt: invitation.createdAt.toISOString(),
    },
    relationships: {
      invitedBy: { data: invitation.invitedBy === null ? null : { type: "users", id: invitation.invitedBy } },
      user: { data: invitation.userId === null ? null : { type: "users", id: invitation.userId } },
      roles: { data: invitation.roles.map((id) => ({ type: "roles", id })) },
      teams: { data: invitation.teams.map((id) => ({ type: "teams", id })) },
    },
    links: { self: `/api/platform/v1/organization/invitations/${invitation.id}` },
  };
}
