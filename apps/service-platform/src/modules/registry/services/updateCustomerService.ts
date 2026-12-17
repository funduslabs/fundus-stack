import { computeEtag } from "@fundusstack/server";
import { assertDocumentId, assertIfMatch } from "../../../http/serverReaders.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { reserveQueuedRelationships } from "../../../shared/outbox/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import type { CustomerServiceChange } from "../interfaces/CustomerServiceChange.ts";
import type { UpdateCustomerServiceInput } from "../interfaces/UpdateCustomerServiceInput.ts";
import { toCustomerServiceResource } from "../mappers/toCustomerServiceResource.ts";
import { findCustomerServiceOfAccount } from "../../../repositories/findCustomerServiceOfAccount.ts";
import { lockCustomerService } from "../repositories/lockCustomerService.ts";
import { lockCustomerServiceAccounts } from "../repositories/lockCustomerServiceAccounts.ts";
import { updateCustomerServiceRow } from "../repositories/updateCustomerServiceRow.ts";
import { assertCustomerServiceAccount } from "./assertCustomerServiceAccount.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { customerServiceAccountTakenError } from "./customerServiceAccountTakenError.ts";
import { customerServiceChangesOf } from "./customerServiceChangesOf.ts";
import { queuePublisherChange } from "./queuePublisherChange.ts";

/**
 * Changes the name, the URL, the certificate authority, the status or the service
 * account of a customer service (the slug never changes). Emits
 * `platform.customer_service.updated` with what changed; nothing
 * when nothing changed. Needs `platform.manage_services` (else `403`); a
 * missing service is `404`, a URL or certificate authority that cannot be
 * used `422`, a stale `If-Match` `412`. The service account is checked as
 * at registration (`assertCustomerServiceAccount`); the one before loses the
 * right to deliver events.
 */
export async function updateCustomerService(
  context: RequestContext,
  input: UpdateCustomerServiceInput,
): Promise<CustomerService> {
  const tenantId = requestTenantOf(context).id;
  const { data } = input.document;
  const serviceAccountId = data.relationships?.serviceAccount?.data?.id;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.customerServiceId });
  await assertTenantPermission(context, { permission: "platform.manage_services" });
  assertCustomerServiceTarget(context, data.attributes ?? {});
  if (serviceAccountId !== undefined) await assertCustomerServiceAccount(context, { serviceAccountId });
  const change = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<CustomerServiceChange> => {
      if (serviceAccountId !== undefined) await lockCustomerServiceAccounts(transaction);
      const current = await lockCustomerService(transaction, input);
      if (current === undefined) return { kind: "not_found" };
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toCustomerServiceResource(current)),
      });
      const plan = customerServiceChangesOf(current, data);
      if (plan.changed.length === 0) return { kind: "done", customerService: current };
      if (serviceAccountId !== undefined && plan.changed.includes("serviceAccount")) {
        if ((await findCustomerServiceOfAccount(transaction, { serviceAccountId })) !== undefined) {
          throw customerServiceAccountTakenError();
        }
      }
      const customerService = await updateCustomerServiceRow(transaction, {
        customerServiceId: current.id,
        changes: plan.changes,
      });
      await queuePublisherChange(transaction, {
        from: current.serviceAccountId,
        to: customerService.serviceAccountId,
      });
      await emitEvent(transaction, {
        type: "platform.customer_service.updated",
        actor: principalActorOf(context),
        data: { customerServiceId: current.id, slug: current.slug, changed: plan.changed },
      });
      await reserveQueuedRelationships(transaction);
      return { kind: "done", customerService };
    },
  });
  if (change.kind === "not_found") throw notFoundError("The customer service");
  await applyQueuedRelationships(context, { tenantId });
  return change.customerService;
}
