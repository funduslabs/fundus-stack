import { createUuidV7, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertAddressAllowed } from "../../../services/assertAddressAllowed.ts";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { IInvitedUser } from "../../../interfaces/IInvitedUser.ts";
import type { IInviteUserArgs } from "../../../interfaces/IInviteUserArgs.ts";
import { insertInvitation } from "../repositories/insertInvitation.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Creates an invitation inside the caller's tenant transaction, valid for
 * `durations.invitation`, and returns it with the token for its link. The
 * caller sends the mail (`sendInvitationMail`) after the commit. A real
 * address in a demo that is not handed over is `422` (`assertAddressAllowed`).
 *
 * @param input - The caller's transaction, the address, roles, teams and inviter.
 * @returns The invitation with the token of its link, or why it was not created.
 */
export async function inviteUser(input: IInviteUserArgs): Promise<IResult<IInvitedUser, IRequestError>> {
  const allowed = await assertAddressAllowed(input.transaction, input);
  if (!allowed.isOk) return allowed;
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
