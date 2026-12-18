import { err, type IResult, ok } from "@fundusstack/core";
import { checkDocumentId, checkIfMatch, computeEtag, type RequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { UpdateCustomerModuleInput } from "../interfaces/UpdateCustomerModuleInput.ts";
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
  context: RequestContext,
  input: UpdateCustomerModuleInput,
): Promise<IResult<CustomerModule, RequestError>> {
  const { id, attributes } = input.document.data;
  const document = checkDocumentId({ documentId: id, resourceId: input.customerModuleId });
  if (!document.isOk) return document;
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_modules" });
  if (!tenantId.isOk) return tenantId;
  const url = assertCustomerModuleUrl(context, attributes.url);
  if (!url.isOk) return url;
  return runTenantTransaction(context, {
    tenantId: tenantId.value,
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
