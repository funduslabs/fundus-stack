import { createOpaqueToken } from "../../../shared/crypto/createOpaqueToken.ts";
import { hashToken } from "../../../shared/crypto/hashToken.ts";
import type { ApplicationContext } from "../../../shared/interfaces/ApplicationContext.ts";
import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import type { ReissueOwnerInvitationInput } from "../../../interfaces/ReissueOwnerInvitationInput.ts";
import { findOwnerInvitation } from "../repositories/findOwnerInvitation.ts";
import { updateInvitationRow } from "../repositories/updateInvitationRow.ts";

/**
 * Gives the owner invitation of an operator a new link and a new expiry
 * (`durations.invitation`) inside the caller's tenant transaction; the old
 * link stops working. Returns it with the token for the mail the caller
 * sends after the commit, or `undefined` when no owner invitation is open:
 * the owner accepted it already.
 */
export async function reissueOwnerInvitation(
  context: ApplicationContext,
  input: ReissueOwnerInvitationInput,
): Promise<InvitedUser | undefined> {
  const invitation = await findOwnerInvitation(input.transaction, { ownerRoleId: input.ownerRoleId });
  if (invitation === undefined) return undefined;
  const token = createOpaqueToken();
  const reissued = await updateInvitationRow(input.transaction, {
    invitationId: invitation.id,
    changes: {
      status: "pending",
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + context.config.durations.invitation),
    },
  });
  return { invitation: reissued, token };
}
