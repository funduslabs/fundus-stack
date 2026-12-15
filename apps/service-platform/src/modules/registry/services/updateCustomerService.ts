import { assertDocumentId, assertIfMatch, computeEtag } from "@fundusstack/server";
import { assertTenantPermission, notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CustomerService } from "../interfaces/CustomerService.ts";
import type { CustomerServiceChange } from "../interfaces/CustomerServiceChange.ts";
import type { UpdateCustomerServiceInput } from "../interfaces/UpdateCustomerServiceInput.ts";
import { toCustomerServiceResource } from "../mappers/toCustomerServiceResource.ts";
import { lockCustomerService } from "../repositories/lockCustomerService.ts";
import { updateCustomerServiceRow } from "../repositories/updateCustomerServiceRow.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { customerServiceChangesOf } from "./customerServiceChangesOf.ts";

/**
 * Changes the URL, the certificate authority or the status of a customer
 * service (the slug never changes). Emits
 * `platform.customer_service.updated` with the changed attributes; nothing
 * when nothing changed. Needs `platform.manage_services` (else `403`); a
 * missing service is `404`, a URL or certificate authority that cannot be
 * used `422`, a stale `If-Match` `412`.
 */
export async function updateCustomerService(
  context: RequestContext,
  input: UpdateCustomerServiceInput,
): Promise<CustomerService> {
  const tenantId = requestTenantOf(context).id;
  const { attributes } = input.document.data;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.customerServiceId });
  await assertTenantPermission(context, { permission: "platform.manage_services" });
  assertCustomerServiceTarget(attributes);
  const change = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<CustomerServiceChange> => {
      const current = await lockCustomerService(transaction, input);
      if (current === undefined) return { kind: "not_found" };
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toCustomerServiceResource(current)),
      });
      const plan = customerServiceChangesOf(current, attributes);
      if (plan.changed.length === 0) return { kind: "done", customerService: current };
      const customerService = await updateCustomerServiceRow(transaction, {
        customerServiceId: current.id,
        changes: plan.changes,
      });
      await emitEvent(transaction, {
        type: "platform.customer_service.updated",
        actor: principalActorOf(context),
        data: { customerServiceId: current.id, slug: current.slug, changed: plan.changed },
      });
      return { kind: "done", customerService };
    },
  });
  if (change.kind === "not_found") throw notFoundError("The customer service");
  return change.customerService;
}
