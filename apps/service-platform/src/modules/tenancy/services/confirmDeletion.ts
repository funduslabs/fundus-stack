import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IDeletionConfirmationResult } from "../interfaces/IDeletionConfirmationResult.ts";
import type { IDeletionEventType } from "../interfaces/IDeletionEventType.ts";
import { confirmingServiceOf } from "./confirmingServiceOf.ts";
import { confirmProductDeletion } from "./confirmProductDeletion.ts";
import { confirmTenantDeletion } from "./confirmTenantDeletion.ts";

/**
 * Records that the calling service has deleted what an event asked it to:
 * only with the credential of a service (`403` `forbidden`), which says which
 * service and which tenant.
 *
 * @param context - The request context.
 * @param eventType - The event whose deletion the service confirms.
 * @returns What the confirmation did, or why it is refused.
 */
export async function confirmDeletion(
  context: IRequestContext,
  eventType: IDeletionEventType,
): Promise<IResult<IDeletionConfirmationResult, IRequestError>> {
  const service = confirmingServiceOf(context);
  if (!service.isOk) return service;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const { slug } = service.value;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      eventType === "platform.tenant.purge_due"
        ? confirmTenantDeletion(transaction, slug)
        : confirmProductDeletion(transaction, slug),
  });
}
