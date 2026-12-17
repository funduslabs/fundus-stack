import { assertDocumentId } from "../../../http/serverReaders.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { applyQueuedRelationships } from "../../../shared/outbox/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ServiceAccount } from "../../../interfaces/ServiceAccount.ts";
import type { UpdateServiceAccountInput } from "../interfaces/UpdateServiceAccountInput.ts";
import { applyServiceAccountUpdate } from "./applyServiceAccountUpdate.ts";
import { serviceAccountRefusalError } from "./serviceAccountRefusalError.ts";

/**
 * Changes, suspends or reactivates a service account
 * (`platform.service_account.updated`, `.suspended`, `.reactivated`). Suspension
 * ends its tenant membership at once, so its tokens hold no permission and
 * authentication refuses them. Refusals are thrown after the transaction.
 */
export async function updateServiceAccount(
  context: RequestContext,
  input: UpdateServiceAccountInput,
): Promise<ServiceAccount> {
  const tenantId = requestTenantOf(context).id;
  assertDocumentId({ documentId: input.document.data.id, resourceId: input.serviceAccountId });
  const change = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => applyServiceAccountUpdate(context, { ...input, transaction }),
  });
  if (change.kind !== "done") throw serviceAccountRefusalError(change);
  await applyQueuedRelationships(context, { tenantId });
  return change.serviceAccount;
}
