import { FundusError } from "@fundusstack/core";
import { assertDocumentId } from "../../../http/jsonApi/assertDocumentId.ts";
import { assertIfMatch } from "../../../http/jsonApi/assertIfMatch.ts";
import { computeEtag } from "../../../http/jsonApi/computeEtag.ts";
import { hasTenantPermission } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Invitation } from "../interfaces/Invitation.ts";
import type { InvitationRevocation } from "../interfaces/InvitationRevocation.ts";
import type { UpdateInvitationInput } from "../interfaces/UpdateInvitationInput.ts";
import { toInvitationResource } from "../mappers/toInvitationResource.ts";
import { lockInvitation } from "../repositories/lockInvitation.ts";
import { updateInvitationRow } from "../repositories/updateInvitationRow.ts";
import { invitationRefusalError } from "./invitationRefusalError.ts";

/**
 * Revokes an invitation, the only change `PATCH` accepts (`status:
 * revoked`, else `422`), and emits `invitation.revoked`; its link stops
 * working. Needs `platform.manage_users` (else `404`); an accepted or
 * revoked invitation is `409`.
 */
export async function revokeInvitation(
  context: RequestContext,
  input: UpdateInvitationInput,
): Promise<Invitation> {
  const tenantId = requestTenantOf(context).id;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.invitationId });
  const permitted = await hasTenantPermission(context, { permission: "platform.manage_users" });
  const revocation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<InvitationRevocation> => {
      const invitation = await lockInvitation(transaction, { invitationId: input.invitationId });
      if (invitation === undefined || !permitted) return { kind: "not_found" };
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toInvitationResource(context, invitation)),
      });
      if (input.document.data.attributes.status !== "revoked") throw onlyRevokedError();
      if (invitation.status !== "pending") return { kind: "not_pending", status: invitation.status };
      const revoked = await updateInvitationRow(transaction, {
        invitationId: invitation.id,
        changes: { status: "revoked", revokedAt: new Date() },
      });
      await emitEvent(transaction, {
        type: "invitation.revoked",
        actor: principalActorOf(context),
        data: { invitationId: invitation.id },
      });
      return { kind: "done", invitation: revoked };
    },
  });
  if (revocation.kind !== "done") throw invitationRefusalError(revocation);
  return revocation.invitation;
}

/** The `422` of a change other than revoking. */
function onlyRevokedError(): FundusError {
  return new FundusError("validation_failed", "Only status revoked can be set.", {
    status: 422,
    details: { source: { pointer: "/data/attributes/status" } },
  });
}
