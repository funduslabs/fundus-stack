import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../shared/outbox/enqueueRelationshipDelete.ts";
import { enqueueRelationshipWrite } from "../../../shared/outbox/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeleteServiceAccountInput } from "../interfaces/DeleteServiceAccountInput.ts";
import { toServiceAccountResource } from "../mappers/toServiceAccountResource.ts";
import { deleteServiceAccountRow } from "../repositories/deleteServiceAccountRow.ts";
import { loadManageableServiceAccount } from "../../../services/loadManageableServiceAccount.ts";
import { removeMemberships } from "./removeMemberships.ts";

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
  const tenantId = requestTenantOf(context).id;
  const subject = { type: "service_account" as const, id: input.serviceAccountId };
  await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const serviceAccount = await loadManageableServiceAccount(context, { ...input, transaction });
      if (serviceAccount === undefined) throw notFoundError("The service account");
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
