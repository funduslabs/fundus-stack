import { computeEtag } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { FundusError } from "@fundusstack/core";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Invitation } from "../../../interfaces/Invitation.ts";
import type { InvitationRevocation } from "../interfaces/InvitationRevocation.ts";
import type { UpdateInvitationInput } from "../interfaces/UpdateInvitationInput.ts";
import { toInvitationResource } from "./toInvitationResource.ts";
import { lockInvitation } from "../repositories/lockInvitation.ts";
import { updateInvitationRow } from "../repositories/updateInvitationRow.ts";
import { invitationRefusalError } from "./invitationRefusalError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Revokes an invitation, the only change `PATCH` accepts (`status:
 * revoked`, else `422`), and emits `platform.invitation.revoked`; its link stops
 * working. Needs `platform.manage_users` (`403`); an accepted or
 * revoked invitation is `409`.
 */
export async function revokeInvitation(
  context: RequestContext,
  input: UpdateInvitationInput,
): Promise<Invitation> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.invitationId });
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_users" }));
  const revocation = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<InvitationRevocation> => {
      const invitation = await lockInvitation(transaction, { invitationId: input.invitationId });
      if (invitation === undefined) return { kind: "not_found" };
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
        type: "platform.invitation.revoked",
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
