import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IInvitation } from "../../../interfaces/IInvitation.ts";
import type { IRevokeInvitationArgs } from "../interfaces/IRevokeInvitationArgs.ts";
import { toInvitationResource } from "./toInvitationResource.ts";
import { lockInvitation } from "../repositories/lockInvitation.ts";
import { updateInvitationRow } from "../repositories/updateInvitationRow.ts";
import { deleteMailsOfTopic } from "../../../repositories/deleteMailsOfTopic.ts";
import { invitationNotPendingError } from "./invitationNotPendingError.ts";

/**
 * Revokes an invitation, the only change `PATCH` accepts (`status:
 * revoked`, else `422`), and emits `platform.invitation.revoked`; its link stops
 * working. Needs `platform.manage_users` (`403`); an accepted or
 * revoked invitation is `409`.
 *
 * @param context - The context of the request.
 * @param input - The invitation, the document and `If-Match`.
 * @returns The invitation as stored, or why it was not revoked.
 */
export async function revokeInvitation(
  context: IRequestContext,
  input: IRevokeInvitationArgs,
): Promise<IResult<IInvitation, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const document = checkDocumentId({ documentId: input.document.data.id, resourceId: input.invitationId });
  if (!document.isOk) return document;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_users" });
  if (!permitted.isOk) return permitted;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const invitation = await lockInvitation(transaction, { invitationId: input.invitationId });
      if (invitation === undefined) return err(notFoundError("The invitation"));
      const currentEtag = computeEtag(toInvitationResource(context, invitation));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      if (input.document.data.attributes.status !== "revoked") {
        return err({
          code: "validation_failed",
          detail: "Only status revoked can be set.",
          source: { pointer: "/data/attributes/status" },
        });
      }
      if (invitation.status !== "pending") return err(invitationNotPendingError(invitation.status));
      const revoked = await updateInvitationRow(transaction, {
        invitationId: invitation.id,
        changes: { status: "revoked", revokedAt: new Date() },
      });
      if (!revoked.isOk) return revoked;
      await recordRevocation(context, transaction, invitation.id);
      return ok(revoked.value);
    },
  });
}

/** Deletes the waiting mail of a revoked invitation, whose link stopped working, and emits `platform.invitation.revoked`. */
async function recordRevocation(
  context: IRequestContext,
  transaction: ITenantTransaction,
  invitationId: string,
): Promise<void> {
  await deleteMailsOfTopic(transaction, { kind: "invitation", topics: [invitationId] });
  await emitEvent(transaction, {
    type: "platform.invitation.revoked",
    actor: principalActorOf(context),
    data: { invitationId },
  });
}
