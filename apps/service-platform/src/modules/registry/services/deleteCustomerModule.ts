import { computeEtag } from "@fundusstack/server";
import { assertIfMatch } from "../../../http/serverReaders.ts";
import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { emitEvent } from "../../../shared/outbox/emitEvent.ts";
import { principalActorOf } from "../../../shared/principalActorOf.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { DeleteCustomerModuleInput } from "../interfaces/DeleteCustomerModuleInput.ts";
import { toCustomerModuleResource } from "../mappers/toCustomerModuleResource.ts";
import { deleteCustomerModuleRow } from "../repositories/deleteCustomerModuleRow.ts";
import { lockCustomerModule } from "../repositories/lockCustomerModule.ts";

/**
 * Removes a customer module and emits `platform.customer_module.deleted`.
 * Needs `platform.manage_modules` (else `403`); a missing module is
 * `404`, a stale `If-Match` `412`.
 */
export async function deleteCustomerModule(
  context: RequestContext,
  input: DeleteCustomerModuleInput,
): Promise<void> {
  const tenantId = requestTenantOf(context).id;
  await assertTenantPermission(context, { permission: "platform.manage_modules" });
  const deleted = await withTenantTransaction(context, {
    tenantId,
    work: async (transaction) => {
      const current = await lockCustomerModule(transaction, input);
      if (current === undefined) return false;
      assertIfMatch({
        ifMatch: input.ifMatch,
        currentEtag: computeEtag(toCustomerModuleResource(current)),
      });
      await deleteCustomerModuleRow(transaction, input);
      await emitEvent(transaction, {
        type: "platform.customer_module.deleted",
        actor: principalActorOf(context),
        data: { customerModuleId: current.id, slug: current.slug },
      });
      return true;
    },
  });
  if (!deleted) throw notFoundError("The customer module");
}
