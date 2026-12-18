import { createUuidV7 } from "@fundusstack/core";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CreateCustomerModuleInput } from "../interfaces/CreateCustomerModuleInput.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import { insertCustomerModule } from "../repositories/insertCustomerModule.ts";
import { assertCustomerModuleUrl } from "./assertCustomerModuleUrl.ts";
import { customerModuleSlugTakenError } from "./customerModuleSlugTakenError.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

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
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_modules" }));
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
