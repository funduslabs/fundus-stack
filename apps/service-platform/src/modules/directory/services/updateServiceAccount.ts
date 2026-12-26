import type { IResult } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IServiceAccount } from "../../../interfaces/IServiceAccount.ts";
import type { IUpdateServiceAccountArgs } from "../interfaces/IUpdateServiceAccountArgs.ts";
import { applyServiceAccountUpdate } from "./applyServiceAccountUpdate.ts";

/**
 * Changes, suspends or reactivates a service account
 * (`platform.service_account.updated`, `.suspended`, `.reactivated`). Suspension
 * ends its tenant membership at once, so its tokens hold no permission and
 * authentication refuses them. A refusal rolls the transaction back.
 *
 * @param context - The context of the request.
 * @param input - The service account, the document and `If-Match`.
 * @returns The service account as stored, or why the change is refused.
 */
export async function updateServiceAccount(
  context: IRequestContext,
  input: IUpdateServiceAccountArgs,
): Promise<IResult<IServiceAccount, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const document = checkDocumentId({
    documentId: input.document.data.id,
    resourceId: input.serviceAccountId,
  });
  if (!document.isOk) return document;
  const tenantId = tenant.value.id;
  const serviceAccount = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => applyServiceAccountUpdate(context, { ...input, transaction }),
  });
  if (serviceAccount.isOk) await applyQueuedRelationships(context, { tenantId });
  return serviceAccount;
}
