import type { JsonApiResource } from "../../../http/jsonApi/interfaces/JsonApiResource.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Invitation } from "../interfaces/Invitation.ts";
import { invitationStatusOf } from "./invitationStatusOf.ts";

/**
 * Turns an invitation into its `invitations` resource. The token is never
 * part of it.
 */
export function toInvitationResource(_context: RequestContext, invitation: Invitation): JsonApiResource {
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
