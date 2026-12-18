import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { DeletionConfirmationResult } from "../interfaces/DeletionConfirmationResult.ts";
import type { DeletionEventType } from "../interfaces/DeletionEventType.ts";
import { confirmingServiceOf } from "./confirmingServiceOf.ts";
import { confirmProductDeletion } from "./confirmProductDeletion.ts";
import { confirmTenantDeletion } from "./confirmTenantDeletion.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Records that the calling service has deleted what an event asked it to:
 * only with the credential of a service (`403` `forbidden`), which says which
 * service and which tenant.
 */
export async function confirmDeletion(
  context: RequestContext,
  eventType: DeletionEventType,
): Promise<DeletionConfirmationResult> {
  const service = confirmingServiceOf(context);
  return withTenantTransaction(context, {
    tenantId: orThrowHttpError(requestTenantOf(context)).id,
    work: (transaction) =>
      eventType === "platform.tenant.purge_due"
        ? confirmTenantDeletion(transaction, service.slug)
        : confirmProductDeletion(transaction, service.slug),
  });
}
