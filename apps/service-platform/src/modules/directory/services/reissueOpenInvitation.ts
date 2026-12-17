import { createOpaqueToken } from "../../../shared/crypto/createOpaqueToken.ts";
import { hashToken } from "../../../shared/crypto/hashToken.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import type { ReissueOpenInvitationInput } from "../../../interfaces/ReissueOpenInvitationInput.ts";
import { findOpenInvitationByEmail } from "../repositories/findOpenInvitationByEmail.ts";
import { updateInvitationRow } from "../repositories/updateInvitationRow.ts";

/**
 * Gives the open invitation of an address that gives a role a new link and
 * a new expiry (`durations.invitation`) inside the caller's tenant
 * transaction, so that inviting the same address again leaves one open
 * invitation; the old link stops working. Returns it with the token for the
 * mail the caller sends after the commit, or `undefined` when the address
 * has no such invitation.
 */
export async function reissueOpenInvitation(
  context: ApplicationContext,
  input: ReissueOpenInvitationInput,
): Promise<InvitedUser | undefined> {
  const invitation = await findOpenInvitationByEmail(input.transaction, { email: input.email });
  if (invitation === undefined || !invitation.roles.includes(input.roleId)) return undefined;
  const token = createOpaqueToken();
  const reissued = await updateInvitationRow(input.transaction, {
    invitationId: invitation.id,
    changes: {
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + context.config.durations.invitation),
    },
  });
  return { invitation: reissued, token };
}
