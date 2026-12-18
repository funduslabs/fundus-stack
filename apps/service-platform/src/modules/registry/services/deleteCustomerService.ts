import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeleteCustomerServiceInput } from "../interfaces/DeleteCustomerServiceInput.ts";
import { toCustomerServiceResource } from "./toCustomerServiceResource.ts";
import { deleteCustomerServiceRow } from "../repositories/deleteCustomerServiceRow.ts";
import { lockCustomerService } from "../repositories/lockCustomerService.ts";
import { queuePublisherChange } from "./queuePublisherChange.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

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
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_services" }));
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
  if (!deleted) throw toHttpError(notFoundError("The customer service"));
  await applyQueuedRelationships(context, { tenantId });
}
