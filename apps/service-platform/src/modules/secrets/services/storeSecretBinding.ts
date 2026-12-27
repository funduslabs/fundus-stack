import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipWrite } from "../../../repositories/enqueueRelationshipWrite.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { internalError } from "../../../services/internalError.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { INewSecretBinding } from "../interfaces/INewSecretBinding.ts";
import type { ISecretBinding } from "../interfaces/ISecretBinding.ts";
import { findSecretBindingById } from "../repositories/findSecretBindingById.ts";
import { insertSecretBinding } from "../repositories/insertSecretBinding.ts";
import { bindingEventDataOf } from "./bindingEventDataOf.ts";
import { toBindingRelationships } from "./toBindingRelationships.ts";

/**
 * Inserts a binding, queues its relationships, reserved for the caller, and
 * emits `platform.secret_binding.created`.
 *
 * @param context - The context of the request.
 * @param transaction - The transaction of the tenant.
 * @param input - The binding.
 * @returns The binding, or `409` `secret_binding_exists`.
 */
export async function storeSecretBinding(
  context: IRequestContext,
  transaction: ITenantTransaction,
  input: INewSecretBinding,
): Promise<IResult<ISecretBinding, IRequestError>> {
  if (!(await insertSecretBinding(transaction, input))) {
    return err({
      code: "secret_binding_exists",
      detail: "The service already has this binding, or one for the same declared secret.",
    });
  }
  const binding = await findSecretBindingById(transaction, { bindingId: input.id });
  if (binding === undefined) return err(internalError("The new binding was not found."));
  await enqueueRelationshipWrite(transaction, {
    updates: toBindingRelationships(transaction.tenantId, input),
  });
  await reserveQueuedRelationships(transaction);
  await emitEvent(transaction, {
    type: "platform.secret_binding.created",
    actor: principalActorOf(context),
    data: bindingEventDataOf(binding),
  });
  return ok(binding);
}
