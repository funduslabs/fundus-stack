import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IDeleteCustomerModuleArgs } from "../interfaces/IDeleteCustomerModuleArgs.ts";
import { toCustomerModuleResource } from "./toCustomerModuleResource.ts";
import { deleteCustomerModuleRow } from "../repositories/deleteCustomerModuleRow.ts";
import { lockCustomerModule } from "../repositories/lockCustomerModule.ts";
import { permittedTenantIdOf } from "./permittedTenantIdOf.ts";

/**
 * Removes a customer module and emits `platform.customer_module.deleted`.
 * Needs `platform.manage_modules` (else `403`); a missing module is
 * `404`, a stale `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The module and `If-Match`.
 * @returns Nothing, or why the deletion was refused.
 */
export async function deleteCustomerModule(
  context: IRequestContext,
  input: IDeleteCustomerModuleArgs,
): Promise<IResult<void, IRequestError>> {
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_modules" });
  if (!tenantId.isOk) return tenantId;
  return runTenantTransaction(context, {
    tenantId: tenantId.value,
    work: async (transaction) => {
      const current = await lockCustomerModule(transaction, input);
      if (current === undefined) return err(notFoundError("The customer module"));
      const currentEtag = computeEtag(toCustomerModuleResource(current));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      await deleteCustomerModuleRow(transaction, input);
      await emitEvent(transaction, {
        type: "platform.customer_module.deleted",
        actor: principalActorOf(context),
        data: { customerModuleId: current.id, slug: current.slug },
      });
      return ok(undefined);
    },
  });
}
