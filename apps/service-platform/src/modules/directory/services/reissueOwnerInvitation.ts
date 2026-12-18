import { type IResult, ok } from "@fundusstack/core";
import type { RequestError } from "@fundusstack/server";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import type { ApplicationContext } from "../../../interfaces/ApplicationContext.ts";
import type { InvitedUser } from "../../../interfaces/InvitedUser.ts";
import type { ReissueOwnerInvitationInput } from "../../../interfaces/ReissueOwnerInvitationInput.ts";
import { findOwnerInvitation } from "../repositories/findOwnerInvitation.ts";
import { updateInvitationRow } from "../repositories/updateInvitationRow.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Gives the owner invitation of an operator a new link and a new expiry
 * (`durations.invitation`) inside the caller's tenant transaction; the old
 * link stops working. Returns it with the token for the mail the caller
 * sends after the commit, or `undefined` when no owner invitation is open:
 * the owner accepted it already.
 *
 * @param context - The context of the application.
 * @param input - The caller's transaction and what finds the invitation.
 * @returns The invitation with the token of its new link, `undefined` when there is none, or the `500` of a failed update.
 */
export async function reissueOwnerInvitation(
  context: ApplicationContext,
  input: ReissueOwnerInvitationInput,
): Promise<IResult<InvitedUser | undefined, RequestError>> {
  const invitation = await findOwnerInvitation(input.transaction, { ownerRoleId: input.ownerRoleId });
  if (invitation === undefined) return ok(undefined);
  const token = createOpaqueToken();
  const reissued = await updateInvitationRow(input.transaction, {
    invitationId: invitation.id,
    changes: {
      status: "pending",
      tokenHash: hashToken(token),
      expiresAt: new Date(Date.now() + usePlatformConfig().durations.invitation),
    },
  });
  if (!reissued.isOk) return reissued;
  return ok({ invitation: reissued.value, token });
}
