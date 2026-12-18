import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { CustomerModule } from "../interfaces/CustomerModule.ts";
import type { CustomerModuleChange } from "../interfaces/CustomerModuleChange.ts";
import type { UpdateCustomerModuleInput } from "../interfaces/UpdateCustomerModuleInput.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { lockCustomerModule } from "../repositories/lockCustomerModule.ts";
import { updateCustomerModuleRow } from "../repositories/updateCustomerModuleRow.ts";
import { assertCustomerModuleUrl } from "./assertCustomerModuleUrl.ts";
import { customerModuleChangesOf } from "./customerModuleChangesOf.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Changes the name, the description, the URL or the status of a customer
 * module (the slug never changes). Emits
 * `platform.customer_module.updated` with the changed attributes; nothing
 * when nothing changed. Needs `platform.manage_modules` (else `403`); a
 * missing module is `404`, a URL that cannot be used
 * `422`, a stale `If-Match` `412`.
 */
export async function updateCustomerModule(
  context: RequestContext,
  input: UpdateCustomerModuleInput,
): Promise<CustomerModule> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const { attributes } = input.document.data;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.customerModuleId });
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_modules" }));
  assertCustomerModuleUrl(context, attributes.url);
  const change = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<CustomerModuleChange> => {
      const current = await lockCustomerModule(transaction, input);
      if (current === undefined) return { kind: "not_found" };
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toCustomerModuleResource(current)),
      });
      const plan = customerModuleChangesOf(current, attributes);
      if (plan.changed.length === 0) return { kind: "done", customerModule: current };
      const customerModule = await updateCustomerModuleRow(transaction, {
        customerModuleId: current.id,
        changes: plan.changes,
      });
      await emitEvent(transaction, {
        type: "platform.customer_module.updated",
        actor: principalActorOf(context),
        data: { customerModuleId: current.id, slug: current.slug, changed: plan.changed },
      });
      return { kind: "done", customerModule };
    },
  });
  if (change.kind === "not_found") throw toHttpError(notFoundError("The customer module"));
  return change.customerModule;
}
