import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationIdInput } from "../interfaces/InvitationIdInput.ts";
import { lockInvitation } from "../repositories/lockInvitation.ts";
import { updateInvitationRow } from "../repositories/updateInvitationRow.ts";
import { invitationNotPendingError } from "./invitationNotPendingError.ts";
import { mailInvitation } from "./mailInvitation.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Sends a pending or expired invitation again with a new link and a new
 * expiry (`durations.invitation`); the old link stops working. Emits
 * `platform.invitation.resent`. Needs `platform.manage_users` (`403`); an
 * accepted or revoked invitation is `409`.
 *
 * @param context - The context of the request.
 * @param input - The invitation.
 * @returns The invitation as stored, or why it was not resent.
 */
export async function resendInvitation(
  context: RequestContext,
  input: InvitationIdInput,
): Promise<IResult<Invitation, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  const token = createOpaqueToken();
  const resent = await runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const invitation = await lockInvitation(transaction, input);
      if (invitation === undefined) return err(notFoundError("The invitation"));
      if (invitation.status !== "pending" && invitation.status !== "expired") {
        return err(invitationNotPendingError(invitation.status));
      }
      const updated = await updateInvitationRow(transaction, {
        invitationId: invitation.id,
        changes: {
          status: "pending",
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + usePlatformConfig().durations.invitation),
        },
      });
      if (!updated.isOk) return updated;
      await emitEvent(transaction, {
        type: "platform.invitation.resent",
        actor: principalActorOf(context),
        data: { invitationId: invitation.id },
      });
      return ok(updated.value);
    },
  });
  if (!resent.isOk) return resent;
  await mailInvitation(context, { invitation: resent.value, token });
  return resent;
}
