import { createUuidV7, type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import type { InviteUserInput } from "../../../interfaces/InviteUserInput.ts";
import { insertInvitation } from "../repositories/insertInvitation.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Creates an invitation inside the caller's tenant transaction, valid for
 * `durations.invitation`, and returns it with the token for its link. The
 * caller sends the mail (`sendInvitationMail`) after the commit.
 *
 * @param context - The context of the application.
 * @param input - The caller's transaction, the address, roles, teams and inviter.
 * @returns The invitation with the token of its link, or the `500` of a failed insert.
 */
export async function inviteUser(
  context: ApplicationContext,
  input: InviteUserInput,
): Promise<IResult<InvitedUser, RequestError>> {
  const token = createOpaqueToken();
  const invitation = await insertInvitation(input.transaction, {
    id: createUuidV7(),
    email: input.email.toLowerCase(),
    tokenHash: hashToken(token),
    roles: input.roles,
    teams: input.teams,
    invitedBy: input.invitedBy,
    expiresAt: new Date(Date.now() + usePlatformConfig().durations.invitation),
  });
  if (!invitation.isOk) return invitation;
  return ok({ invitation: invitation.value, token });
}
