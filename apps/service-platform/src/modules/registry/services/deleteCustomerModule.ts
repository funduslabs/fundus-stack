import { computeEtag, toHttpError } from "@fundusstack/server";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeleteCustomerModuleInput } from "../interfaces/DeleteCustomerModuleInput.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { deleteCustomerModuleRow } from "../repositories/deleteCustomerModuleRow.ts";
import { lockCustomerModule } from "../repositories/lockCustomerModule.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Removes a customer module and emits `platform.customer_module.deleted`.
 * Needs `platform.manage_modules` (else `403`); a missing module is
 * `404`, a stale `If-Match` `412`.
 */
export async function deleteCustomerModule(
  context: RequestContext,
  input: DeleteCustomerModuleInput,
): Promise<void> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_modules" }));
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
  if (!deleted) throw toHttpError(notFoundError("The customer module"));
}
