import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { IInvitedUser } from "../../../interfaces/IInvitedUser.ts";
import type { IReissueOpenInvitationArgs } from "../../../interfaces/IReissueOpenInvitationArgs.ts";
import { findOpenInvitationByEmail } from "../repositories/findOpenInvitationByEmail.ts";
import { updateInvitationRow } from "../repositories/updateInvitationRow.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Gives the open invitation of an address that gives a role a new link and
 * a new expiry (`durations.invitation`) inside the caller's tenant
 * transaction, so that inviting the same address again leaves one open
 * invitation; the old link stops working. Returns it with the token for the
 * mail the caller sends after the commit, or `undefined` when the address
 * has no such invitation.
 *
 * @param input - The caller's transaction and what finds the invitation.
 * @returns The invitation with the token of its new link, `undefined` when there is none, or the `500` of a failed update.
 */
export async function reissueOpenInvitation(
  input: IReissueOpenInvitationArgs,
): Promise<IResult<IInvitedUser | undefined, IRequestError>> {
  const invitation = await findOpenInvitationByEmail(input.transaction, { email: input.email });
  if (invitation === undefined || !invitation.roles.includes(input.roleId)) return ok(undefined);
  const token = createOpaqueToken();
  const reissued = await updateInvitationRow(input.transaction, {
    invitationId: invitation.id,
    changes: {
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + usePlatformConfig().durations.invitation),
    },
  });
  if (!reissued.isOk) return reissued;
  return ok({ invitation: reissued.value, token });
}
