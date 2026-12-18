import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeleteServiceAccountInput } from "../interfaces/DeleteServiceAccountInput.ts";
import { toServiceAccountResource } from "./toServiceAccountResource.ts";
import { deleteServiceAccountRow } from "../repositories/deleteServiceAccountRow.ts";
import { loadManageableServiceAccount } from "../../../services/loadManageableServiceAccount.ts";
import { removeMemberships } from "./removeMemberships.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Deletes a service account with its roles and permissions
 * (`*.unassigned`), its team memberships (`platform.team.member_removed`) and its
 * SpiceDB relationships, and emits `platform.service_account.deleted`; the identity
 * module revokes its tokens on that event. Authentication refuses them at
 * once, since the account is gone.
 */
export async function deleteServiceAccount(
  context: RequestContext,
  input: DeleteServiceAccountInput,
): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const subject = { type: "service_account" as const, id: input.serviceAccountId };
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const serviceAccount = orThrowHttpError(
        await loadManageableServiceAccount(context, { ...input, transaction }),
      );
      if (serviceAccount === undefined) throw toHttpError(notFoundError("The service account"));
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toServiceAccountResource(context, serviceAccount)),
      });
      await input.access.removeSubjectAssignments(context, { transaction, subject });
      await removeMemberships(context, { transaction, memberType: subject.type, memberId: subject.id });
      await deleteServiceAccountRow(transaction, input);
      await enqueueRelationshipWrite(transaction, {
        updates: [
          {
            operation: "delete",
            relationship: { resource: { type: "tenant", id: tenantId }, relation: "member", subject },
          },
        ],
      });
      await enqueueRelationshipDelete(transaction, {
        filter: { resourceType: "service_account", resourceId: subject.id },
      });
      await reserveQueuedRelationships(transaction);
      await emitEvent(transaction, {
        type: "platform.service_account.deleted",
        actor: principalActorOf(context),
        data: { serviceAccountId: subject.id },
      });
    },
  });
  await applyQueuedRelationships(context, { tenantId });
}
