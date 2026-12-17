import { createUuidV7 } from "@fundusstack/core";
import { createOpaqueToken } from "../../../shared/crypto/createOpaqueToken.ts";
import { hashToken } from "../../../shared/crypto/hashToken.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import type { InviteUserInput } from "../../../interfaces/InviteUserInput.ts";
import { insertInvitation } from "../repositories/insertInvitation.ts";

/**
 * Creates an invitation inside the caller's tenant transaction, valid for
 * `durations.invitation`, and returns it with the token for its link. The
 * caller sends the mail (`sendInvitationMail`) after the commit.
 */
export async function inviteUser(context: ApplicationContext, input: InviteUserInput): Promise<InvitedUser> {
  const token = createOpaqueToken();
  const invitation = await insertInvitation(input.transaction, {
    id: createUuidV7(),
    email: input.email.toLowerCase(),
    tokenHash: hashToken(token),
    roles: input.roles,
    teams: input.teams,
    invitedBy: input.invitedBy,
    expiresAt: new Date(Date.now() + context.config.durations.invitation),
  });
  return { invitation, token };
}
