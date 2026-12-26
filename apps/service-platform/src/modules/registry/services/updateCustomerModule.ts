import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { assertHandedOver } from "../../../services/assertHandedOver.ts";
import { runFeatureTransaction } from "../../../services/runFeatureTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ICustomerModule } from "../interfaces/ICustomerModule.ts";
import type { IUpdateCustomerModuleArgs } from "../interfaces/IUpdateCustomerModuleArgs.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { lockCustomerModule } from "../repositories/lockCustomerModule.ts";
import { updateCustomerModuleRow } from "../repositories/updateCustomerModuleRow.ts";
import { assertCustomerModuleUrl } from "./assertCustomerModuleUrl.ts";
import { customerModuleChangesOf } from "./customerModuleChangesOf.ts";
import { permittedTenantIdOf } from "./permittedTenantIdOf.ts";

/**
 * Changes the name, the description, the URL or the status of a customer
 * module (the slug never changes). Emits
 * `platform.customer_module.updated` with the changed attributes; nothing
 * when nothing changed. Needs `platform.manage_modules` (else `403`); a
 * missing module is `404`, a URL that cannot be used
 * `422`, a stale `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The module, the update document and `If-Match`.
 * @returns The module as stored, or why the change was refused.
 */
export async function updateCustomerModule(
  context: IRequestContext,
  input: IUpdateCustomerModuleArgs,
): Promise<IResult<ICustomerModule, IRequestError>> {
  const { id, attributes } = input.document.data;
  const document = checkDocumentId({ documentId: id, resourceId: input.customerModuleId });
  if (!document.isOk) return document;
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_modules" });
  if (!tenantId.isOk) return tenantId;
  const possible = assertHandedOver(context);
  if (!possible.isOk) return possible;
  const url = assertCustomerModuleUrl(attributes.url);
  if (!url.isOk) return url;
  return runFeatureTransaction(context, {
    tenantId: tenantId.value,
    feature: "add_customer_modules",
    work: async (transaction) => {
      const current = await lockCustomerModule(transaction, input);
      if (current === undefined) return err(notFoundError("The customer module"));
      const currentEtag = computeEtag(toCustomerModuleResource(current));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      const plan = customerModuleChangesOf(current, attributes);
      if (plan.changed.length === 0) return ok(current);
      const changes = plan.changes;
      const customerModule = await updateCustomerModuleRow(transaction, {
        customerModuleId: current.id,
        changes,
      });
      if (!customerModule.isOk) return customerModule;
      await emitEvent(transaction, {
        type: "platform.customer_module.updated",
        actor: principalActorOf(context),
        data: { customerModuleId: current.id, slug: current.slug, changed: plan.changed },
      });
      return customerModule;
    },
  });
}
