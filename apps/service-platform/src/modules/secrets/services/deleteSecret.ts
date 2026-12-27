import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { applyQueuedRelationships } from "../../../repositories/applyQueuedRelationships.ts";
import { emitEvent } from "../../../repositories/emitEvent.ts";
import { enqueueRelationshipDelete } from "../../../repositories/enqueueRelationshipDelete.ts";
import { reserveQueuedRelationships } from "../../../repositories/reserveQueuedRelationships.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import { principalActorOf } from "../../../services/principalActorOf.ts";
import type { ISecretIfMatch } from "../interfaces/ISecretIfMatch.ts";
import { deleteSecretRow } from "../repositories/deleteSecretRow.ts";
import { assertUnbound } from "./assertUnbound.ts";
import { lockCurrentSecret } from "./lockCurrentSecret.ts";
import { readPermittedSecret } from "./readPermittedSecret.ts";
import { secretEventDataOf } from "./secretEventDataOf.ts";

/**
 * Deletes a secret with its value and emits `platform.secret.deleted`.
 * Needs `write` on it. Not while a service uses it: the error lists the
 * consumers.
 *
 * @param context - The context of the request.
 * @param input - The id of the secret and `If-Match`.
 * @returns Nothing, or why it was not deleted.
 */
export async function deleteSecret(
  context: IRequestContext,
  input: ISecretIfMatch,
): Promise<IResult<void, IRequestError>> {
  const permitted = await readPermittedSecret(context, { ...input, permission: "write" });
  if (!permitted.isOk) return permitted;
  const { tenantId } = permitted.value;
  const deleted = await runTenantTransaction(context, {
    tenantId,
    work: async (transaction): Promise<IResult<void, IRequestError>> => {
      const secret = await lockCurrentSecret(transaction, input);
      if (!secret.isOk) return secret;
      const unbound = await assertUnbound(transaction, { secretIds: [input.secretId] });
      if (!unbound.isOk) return unbound;
      await deleteSecretRow(transaction, input);
      await enqueueRelationshipDelete(transaction, {
        filter: { resourceType: "secrets/secret", resourceId: input.secretId },
      });
      await reserveQueuedRelationships(transaction);
      await emitEvent(transaction, {
        type: "platform.secret.deleted",
        actor: principalActorOf(context),
        data: secretEventDataOf(secret.value),
      });
      return ok(undefined);
    },
  });
  if (deleted.isOk) await applyQueuedRelationships(context, { tenantId });
  return deleted;
}
