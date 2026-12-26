import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { createOpaqueToken } from "../../../services/createOpaqueToken.ts";
import { hashToken } from "../../../services/hashToken.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IInvitationId } from "../interfaces/IInvitationId.ts";
import { lockInvitation } from "../repositories/lockInvitation.ts";
import { updateInvitationRow } from "../repositories/updateInvitationRow.ts";
import { countInvitationMail } from "./countInvitationMail.ts";
import { invitationNotPendingError } from "./invitationNotPendingError.ts";
import { openMailBatch } from "../../../services/openMailBatch.ts";
import { queueInvitationMail } from "../../../services/queueInvitationMail.ts";
import type { IQueueInvitationMailArgs } from "../../../interfaces/IQueueInvitationMailArgs.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { usePlatformConfig } from "../../../clients/usePlatformConfig.ts";

/**
 * Sends a pending or expired invitation again with a new link and a new
 * expiry (`durations.invitation`); the old link stops working. Emits
 * `platform.invitation.resent`. Needs `platform.manage_users` (`403`); an
 * accepted or revoked invitation is `409`, more a day than the tenant may
 * send `429` (`countInvitationMail`).
 *
 * @param context - The context of the request.
 * @param input - The invitation.
 * @returns The invitation as stored, or why it was not resent.
 */
export async function resendInvitation(
  context: IRequestContext,
  input: IInvitationId,
): Promise<IResult<IInvitation, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  const token = createOpaqueToken();
  const mails = await openMailBatch(tenant.value);
  if (!mails.isOk) return mails;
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
      const { name: organizationName, defaultLocale: language } = tenant.value;
      const mail = { mails: mails.value, language, organizationName, host: context.url.host, token };
      const announced = await announceResend(context, transaction, { ...mail, invitation: updated.value });
      return announced.isOk ? ok(updated.value) : announced;
    },
  });
  if (!resent.isOk) return resent;
  return resent;
}

/** Queues the mail with the new link, which replaces a waiting one with the old link, and emits `platform.invitation.resent`. */
async function announceResend(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: IQueueInvitationMailArgs,
): Promise<IResult<void, IRequestError>> {
  const counted = await countInvitationMail(context);
  if (!counted.isOk) return counted;
  const queued = await queueInvitationMail(transaction, input);
  if (!queued.isOk) return queued;
  await emitEvent(transaction, {
    type: "platform.invitation.resent",
    actor: principalActorOf(context),
    data: { invitationId: input.invitation.id },
  });
  return ok(undefined);
}
