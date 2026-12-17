import { createUuidV7 } from "@fundusstack/core";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { CreateCustomerModuleInput } from "../interfaces/CreateCustomerModuleInput.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import { insertCustomerModule } from "../repositories/insertCustomerModule.ts";
import { assertCustomerModuleUrl } from "./assertCustomerModuleUrl.ts";
import { customerModuleSlugTakenError } from "./customerModuleSlugTakenError.ts";

/**
 * Registers a customer module of the organization and emits
 * `platform.customer_module.created`. Needs `platform.manage_modules`
 * (else `403`); a URL that cannot be used is
 * `422`, a slug another module of the organization has `409`
 * `customer_module_slug_taken`.
 */
export async function createCustomerModule(
  context: RequestContext,
  input: CreateCustomerModuleInput,
): Promise<CustomerModule> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_modules" });
  assertCustomerModuleUrl(context, input.url);
  return withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const created = await insertCustomerModule(transaction, {
        id: createUuidV7(),
        slug: input.slug,
        name: input.name,
        description: input.description ?? "",
        url: input.url,
        status: input.status ?? "active",
      });
      if (created === undefined) throw customerModuleSlugTakenError();
      await emitEvent(transaction, {
        type: "platform.customer_module.created",
        actor: principalActorOf(context),
        data: { customerModuleId: created.id, slug: created.slug },
      });
      return created;
    },
  });
}
