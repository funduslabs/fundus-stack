import type { IUserInvitation } from "../interfaces/IUserInvitation.ts";

/**
 * The document that invites someone (`POST /organization/invitations`).
 * It names teams and roles only if there are any, since naming them needs
 * `platform.manage_teams` and `platform.manage_access`.
 *
 * @param invitation The address, the teams and the roles.
 * @returns The document.
 */
export function invitationDocumentOf(invitation: IUserInvitation): Readonly<Record<string, unknown>> {
  const { email, teamIds, roleIds } = invitation;
  const teams = { data: teamIds.map((id) => ({ type: "teams", id })) };
  const roles = { data: roleIds.map((id) => ({ type: "roles", id })) };
  return {
    data: {
      type: "invitations",
      attributes: { email },
      relationships: {
        ...(teamIds.length > 0 && { teams }),
        ...(roleIds.length > 0 && { roles }),
      },
    },
  };
}
