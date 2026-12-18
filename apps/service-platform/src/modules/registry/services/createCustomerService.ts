import { createUuidV7 } from "@fundusstack/core";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CreateCustomerServiceInput } from "../interfaces/CreateCustomerServiceInput.ts";
import type { CustomerService } from "../../../interfaces/CustomerService.ts";
import { findCustomerServiceOfAccount } from "../../../repositories/findCustomerServiceOfAccount.ts";
import { insertCustomerService } from "../repositories/insertCustomerService.ts";
import { lockCustomerServiceAccounts } from "../repositories/lockCustomerServiceAccounts.ts";
import { assertCustomerServiceAccount } from "./assertCustomerServiceAccount.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { customerServiceAccountTakenError } from "./customerServiceAccountTakenError.ts";
import { queuePublisherChange } from "./queuePublisherChange.ts";
import { customerServiceSlugTakenError } from "./customerServiceSlugTakenError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Registers a customer service of the organization and emits
 * `platform.customer_service.created`. Needs `platform.manage_services`
 * (else `403`); a URL or certificate authority that cannot be used is
 * `422`, a slug another service of the organization has `409`
 * `customer_service_slug_taken`. A service account named for its events
 * gets the right to deliver them (`assertCustomerServiceAccount`); one of
 * another customer service is `409` `conflict`.
 */
export async function createCustomerService(
  context: RequestContext,
  input: CreateCustomerServiceInput,
): Promise<CustomerService> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_services" }));
  assertCustomerServiceTarget(context, input);
  const serviceAccountId = input.serviceAccountId ?? null;
  if (serviceAccountId !== null) await assertCustomerServiceAccount(context, { serviceAccountId });
  const customerService = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      if (serviceAccountId !== null) {
        await lockCustomerServiceAccounts(transaction);
        if ((await findCustomerServiceOfAccount(transaction, { serviceAccountId })) !== undefined) {
          throw customerServiceAccountTakenError();
        }
      }
      const created = await insertCustomerService(transaction, {
        id: createUuidV7(),
        slug: input.slug,
        name: input.name ?? input.slug,
        url: input.url,
        certificateAuthority: input.certificateAuthority,
        serviceAccountId,
        status: input.status ?? "active",
      });
      if (created === undefined) throw customerServiceSlugTakenError();
      await queuePublisherChange(transaction, { from: null, to: serviceAccountId });
      await emitEvent(transaction, {
        type: "platform.customer_service.created",
        actor: principalActorOf(context),
        data: { customerServiceId: created.id, slug: created.slug },
      });
      await reserveQueuedRelationships(transaction);
      return created;
    },
  });
  await applyQueuedRelationships(context, { tenantId });
  return customerService;
}
