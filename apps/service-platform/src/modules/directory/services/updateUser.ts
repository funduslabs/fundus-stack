import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, type IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IUpdateUserArgs } from "../interfaces/IUpdateUserArgs.ts";
import type { IUser } from "../../../interfaces/IUser.ts";
import { applyUserUpdate } from "./applyUserUpdate.ts";

/**
 * Changes a user, deactivates or reactivates it (`platform.user.updated`,
 * `platform.user.deactivated`, `platform.user.reactivated`). Deactivation ends the user's
 * tenant membership at once and its sessions through the outbox; the last
 * active owner cannot be deactivated (`409` `last_owner`). A refusal rolls
 * the transaction back.
 *
 * @param context - The context of the request.
 * @param input - The user, the document and `If-Match`.
 * @returns The user as stored, or why the change is refused.
 */
export async function updateUser(
  context: IRequestContext,
  input: IUpdateUserArgs,
): Promise<IResult<IUser, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const document = checkDocumentId({ documentId: input.document.data.id, resourceId: input.userId });
  if (!document.isOk) return document;
  const tenantId = tenant.value.id;
  const update = await runTenantTransaction(context, {
    tenantId,
    work: (transaction) => applyUserUpdate(context, { ...input, transaction }),
  });
  if (!update.isOk) return update;
  if (update.value.hasStatusChanged) await applyQueuedRelationships(context, { tenantId });
  return ok(update.value.user);
}
