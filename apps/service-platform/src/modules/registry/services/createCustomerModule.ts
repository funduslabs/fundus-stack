import { createUuidV7, err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertHandedOver } from "../../../services/assertHandedOver.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ICustomerModuleAttributes } from "../interfaces/ICustomerModuleAttributes.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import { insertCustomerModule } from "../repositories/insertCustomerModule.ts";
import { assertCustomerModuleUrl } from "./assertCustomerModuleUrl.ts";
import { customerModuleSlugTakenError } from "./customerModuleSlugTakenError.ts";
import { permittedTenantIdOf } from "./permittedTenantIdOf.ts";

/**
 * Registers a customer module of the organization and emits
 * `platform.customer_module.created`. Needs `platform.manage_modules`
 * (else `403`); a URL that cannot be used is
 * `422`, a slug another module of the organization has `409`
 * `customer_module_slug_taken`.
 *
 * @param context - The request context.
 * @param input - The attributes of the new module.
 * @returns The module as stored, or why it was refused.
 */
export async function createCustomerModule(
  context: IRequestContext,
  input: ICustomerModuleAttributes,
): Promise<IResult<ICustomerModule, IRequestError>> {
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_modules" });
  if (!tenantId.isOk) return tenantId;
  const possible = assertHandedOver(context);
  if (!possible.isOk) return possible;
  const url = assertCustomerModuleUrl(input.url);
  if (!url.isOk) return url;
  return runFeatureTransaction(context, {
    tenantId: tenantId.value,
    feature: "add_customer_modules",
    work: async (transaction) => {
      const created = await insertCustomerModule(transaction, {
        id: createUuidV7(),
        slug: input.slug,
        name: input.name,
        description: input.description ?? "",
        url: input.url,
        status: input.status ?? "active",
      });
      if (created === undefined) return err(customerModuleSlugTakenError());
      await emitEvent(transaction, {
        type: "platform.customer_module.created",
        actor: principalActorOf(context),
        data: { customerModuleId: created.id, slug: created.slug },
      });
      return ok(created);
    },
  });
}
