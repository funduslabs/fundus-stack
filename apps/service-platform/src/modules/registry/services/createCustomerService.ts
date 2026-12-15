import { createUuidV7 } from "@fundusstack/core";
import { assertTenantPermission } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/index.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CreateCustomerServiceInput } from "../interfaces/CreateCustomerServiceInput.ts";
import type { CustomerService } from "../interfaces/CustomerService.ts";
import { insertCustomerService } from "../repositories/insertCustomerService.ts";
import { assertCustomerServiceTarget } from "./assertCustomerServiceTarget.ts";
import { customerServiceSlugTakenError } from "./customerServiceSlugTakenError.ts";

/**
 * Registers a customer service of the organization and emits
 * `platform.customer_service.created`. Needs `platform.manage_services`
 * (else `403`); a URL or certificate authority that cannot be used is
 * `422`, a slug another service of the organization has `409`
 * `customer_service_slug_taken`.
 */
export async function createCustomerService(
  context: RequestContext,
  input: CreateCustomerServiceInput,
): Promise<CustomerService> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_services" });
  assertCustomerServiceTarget(input);
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const created = await insertCustomerService(transaction, {
        id: createUuidV7(),
        slug: input.slug,
        url: input.url,
        certificateAuthority: input.certificateAuthority,
        status: input.status ?? "active",
      });
      if (created === undefined) throw customerServiceSlugTakenError();
      await emitEvent(transaction, {
        type: "platform.customer_service.created",
        actor: principalActorOf(context),
        data: { customerServiceId: created.id, slug: created.slug },
      });
      return created;
    },
  });
}
