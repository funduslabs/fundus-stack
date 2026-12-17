import { createOpaqueToken } from "../../../shared/crypto/createOpaqueToken.ts";
import { hashToken } from "../../../shared/crypto/hashToken.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationChange } from "../interfaces/InvitationChange.ts";
import type { InvitationIdInput } from "../interfaces/InvitationIdInput.ts";
import { lockInvitation } from "../repositories/lockInvitation.ts";
import { updateInvitationRow } from "../repositories/updateInvitationRow.ts";
import { invitationRefusalError } from "./invitationRefusalError.ts";
import { mailInvitation } from "./mailInvitation.ts";

/**
 * Sends a pending or expired invitation again with a new link and a new
 * expiry (`durations.invitation`); the old link stops working. Emits
 * `platform.invitation.resent`. Needs `platform.manage_users` (`403`); an
 * accepted or revoked invitation is `409`.
 */
export async function resendInvitation(
  context: RequestContext,
  input: InvitationIdInput,
): Promise<Invitation> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_users" });
  const token = createOpaqueToken();
  const change = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<InvitationChange> => {
      const invitation = await lockInvitation(transaction, input);
      if (invitation === undefined) return { kind: "not_found" };
      if (invitation.status !== "pending" && invitation.status !== "expired") {
        return { kind: "not_pending", status: invitation.status };
      }
      const resent = await updateInvitationRow(transaction, {
        invitationId: invitation.id,
        changes: {
          status: "pending",
          tokenHash: hashToken(token),
          expiresAt: new Date(Date.now() + context.config.durations.invitation),
        },
      });
      await emitEvent(transaction, {
        type: "platform.invitation.resent",
        actor: principalActorOf(context),
        data: { invitationId: invitation.id },
      });
      return { kind: "done", invitation: resent, token };
    },
  });
  if (change.kind !== "done") throw invitationRefusalError(change);
  await mailInvitation(context, change);
  return change.invitation;
}
