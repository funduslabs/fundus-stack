import { err, type IResult, ok } from "@fundusstack/core";
import { checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { IDeleteCustomerServiceArgs } from "../interfaces/IDeleteCustomerServiceArgs.ts";
import { toCustomerServiceResource } from "./toCustomerServiceResource.ts";
import { deleteCustomerServiceRow } from "../repositories/deleteCustomerServiceRow.ts";
import { lockCustomerService } from "../repositories/lockCustomerService.ts";
import { queuePublisherChange } from "./queuePublisherChange.ts";
import { permittedTenantIdOf } from "./permittedTenantIdOf.ts";

/**
 * Removes a customer service and emits `platform.customer_service.deleted`;
 * its service account may deliver no events any more, and its permissions
 * leave the roles and subjects of the organization with their relationships
 * (`deleteCustomerServiceAccess`).
 * Needs `platform.manage_services` (else `403`); a missing service is
 * `404`, a stale `If-Match` `412`.
 *
 * @param context - The request context.
 * @param input - The service, `If-Match` and the writes of access.
 * @returns Nothing, or why the deletion was refused.
 */
export async function deleteCustomerService(
  context: IRequestContext,
  input: IDeleteCustomerServiceArgs,
): Promise<IResult<void, IRequestError>> {
  const tenantId = await permittedTenantIdOf(context, { permission: "platform.manage_services" });
  if (!tenantId.isOk) return tenantId;
  const deleted = await runTenantTransaction(context, {
    tenantId: tenantId.value,
    work: async (transaction) => {
      const current = await lockCustomerService(transaction, input);
      if (current === undefined) return err(notFoundError("The customer service"));
      const currentEtag = computeEtag(toCustomerServiceResource(current));
      const fresh = checkIfMatch({ ifMatch: input.ifMatch, currentEtag });
      if (!fresh.isOk) return fresh;
      await deleteCustomerServiceRow(transaction, input);
      await input.access.deleteCustomerServiceAccess(context, { transaction, slug: current.slug });
      await queuePublisherChange(transaction, { from: current.serviceAccountId, to: null });
      await emitEvent(transaction, {
        type: "platform.customer_service.deleted",
        actor: principalActorOf(context),
        data: { customerServiceId: current.id, slug: current.slug },
      });
      await reserveQueuedRelationships(transaction);
      return ok(undefined);
    },
  });
  if (!deleted.isOk) return deleted;
  await applyQueuedRelationships(context, { tenantId: tenantId.value });
  return ok(undefined);
}
