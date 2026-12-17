import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeleteCustomerServiceInput } from "../interfaces/DeleteCustomerServiceInput.ts";
import { toCustomerServiceResource } from "../mappers/toCustomerServiceResource.ts";
import { deleteCustomerServiceRow } from "../repositories/deleteCustomerServiceRow.ts";
import { lockCustomerService } from "../repositories/lockCustomerService.ts";
import { queuePublisherChange } from "./queuePublisherChange.ts";

/**
 * Removes a customer service and emits `platform.customer_service.deleted`;
 * its service account may deliver no events any more, and its permissions
 * leave the roles and subjects of the organization with their relationships
 * (`deleteCustomerServiceAccess`).
 * Needs `platform.manage_services` (else `403`); a missing service is
 * `404`, a stale `If-Match` `412`.
 */
export async function deleteCustomerService(
  context: RequestContext,
  input: DeleteCustomerServiceInput,
): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_services" });
  const deleted = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockCustomerService(transaction, input);
      if (current === undefined) return false;
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toCustomerServiceResource(current)),
      });
      await deleteCustomerServiceRow(transaction, input);
      await input.access.deleteCustomerServiceAccess(context, { transaction, slug: current.slug });
      await queuePublisherChange(transaction, { from: current.serviceAccountId, to: null });
      await emitEvent(transaction, {
        type: "platform.customer_service.deleted",
        actor: principalActorOf(context),
        data: { customerServiceId: current.id, slug: current.slug },
      });
      await reserveQueuedRelationships(transaction);
      return true;
    },
  });
  if (!deleted) throw notFoundError("The customer service");
  await applyQueuedRelationships(context, { tenantId });
}
